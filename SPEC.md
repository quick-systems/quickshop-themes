# quickshop theme spec (format version 2)

A theme is a folder under `themes/<theme-id>/` with:

| File | Required | Purpose |
|------|----------|---------|
| `theme.json` | yes | The theme definition (format version 2, described below). |
| `style.css` | no | Optional custom CSS, checked by the safe CSS rules below. |
| `previews/01.png` to `previews/05.png` | no | 3 to 5 screenshots of the fixed scenes below. `01.png` is the cover in the theme store. |
| `preview.svg` or `preview.png` | no | Single preview image, used as the cover when there is no `previews` folder and by older quickshop versions. |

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
    "typography": { "family": "system", "baseSize": 16, "headingWeight": 900, "letterSpacing": -0.03 },
    "radius": { "card": 14, "button": 12, "input": 12 },
    "shadow": { "card": "none", "button": "glow" },
    "spacing": { "scale": "normal" },
    "motion": { "entrance": true }
  },
  "layout": {
    "header": { "style": "centered", "sticky": false },
    "hero": { "style": "gradient" },
    "products": { "columns": 3, "gap": 18, "cardStyle": "solid" },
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
  "responsive": { "breakpoint": 640, "mobile": { "columns": "auto", "headerStyle": "inherit" } }
}
```

Only `schemaVersion` and `meta.name` are required. Every other field is optional and falls back to the default shown in the tables below. Unknown keys anywhere in the file are rejected.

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
| `typography.family` | `system`, `humanist`, `geometric`, `rounded`, `serif`, `mono`, `geist` | `system` |
| `typography.baseSize` | whole number 12 to 20 (px) | `16` |
| `typography.headingWeight` | `400`, `500`, `600`, `700`, `800`, `900` | `900` |
| `typography.letterSpacing` | number from -0.05 to 0.1 (em, used for headings) | `-0.03` |
| `radius.card`, `radius.button`, `radius.input` | whole number 0 to 40 (px) | `16`, `12`, `12` |
| `shadow.card` | `none`, `sm`, `md`, `lg` | `none` |
| `shadow.button` | `none`, `sm`, `md`, `lg`, `glow` | `glow` |
| `spacing.scale` | `compact`, `normal`, `relaxed` | `normal` |
| `motion.entrance` | `true` or `false` (entrance animations) | `true` |

A color is a hex color (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb()`, `rgba()`, `hsl()` or `hsla()` with plain numbers, or one of `transparent`, `white`, `black`, `currentColor`. Font families are fixed stacks of system fonts (plus the Geist font quickshop already ships); themes cannot load fonts.

### layout

| Field | Values | Default |
|-------|--------|---------|
| `header.style` | `classic` (logo left), `centered`, `minimal` | `centered` |
| `header.sticky` | `true` or `false` | `false` |
| `hero.style` | `gradient`, `minimal`, `banner` (accent banner without an image), `split` (text and an art panel) | `gradient` |
| `products.columns` | `2`, `3`, `4` | `3` |
| `products.gap` | whole number 8 to 32 (px) | `18` |
| `products.cardStyle` | `solid`, `glass`, `outline`, `flat` | `solid` |
| `navigation.style` | `cards` (mode picker), `tabs`, `pills`, `sidebar` | `cards` |
| `footer.style` | `simple`, `columns`, `minimal` | `simple` |
| `sections` | ordered list of unique section ids, must include `products` | see below |
| `banners.style` | `inline`, `full` | `inline` |

Section ids: `info` (the short line under the shop name), `network` (server address and player count), `motd` (the shop message of the day, rendered only when the shop has one), `products` (the catalog), `categories` (category navigation inside the catalog), `topBuyers`.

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
| `mobile.headerStyle` | `inherit`, `classic`, `centered`, `minimal` | `inherit` |

The mobile values apply below the breakpoint.

## Custom CSS (style.css)

`style.css` is optional. Use it only for touches the tokens cannot express. It is validated by a strict checker and the storefront renders the checked copy, never the raw file.

* Every selector must start with `.qs-store`, for example `.qs-store .qs-card:hover`.
* Selectors may only use classes and data attributes from the DOM contract below, the elements `a`, `b`, `button`, `h1`, `h2`, `h3`, `img`, `input`, `p`, `small`, `span`, `strong`, the combinators (space, `>`, `+`, `~`; directly after `.qs-store` only space or `>`), the pseudo classes `:hover`, `:focus`, `:focus-visible`, `:focus-within`, `:active`, `:disabled`, `:empty`, `:first-child`, `:last-child`, `:only-child`, `:first-of-type`, `:last-of-type`, `:nth-child()`, `:nth-of-type()`, `:nth-last-child()`, and the pseudo elements `::before`, `::after`, `::placeholder`.
* Attribute selectors are limited to `[data-x="value"]` with a data attribute and value from the contract. `:is()`, `:where()`, `:not()`, `:has()`, `*` and `#id` are rejected.
* The only at-rule is `@media`, not nested, with `min-width` or `max-width` in px (up to 4000), `prefers-reduced-motion`, `prefers-color-scheme`, `hover`, `pointer` or `orientation`. `@import`, `@font-face`, `@keyframes` and every other at-rule are rejected.
* Properties come from a fixed allowlist (colors, backgrounds, borders, radius, shadows, spacing, sizing, flex and grid, transforms, transitions, opacity, filters, masks, `content`). Custom properties must be named `--qs-*` and `var()` may only read `--qs-*`.
* Values may not contain `url()`, `image()`, `image-set()`, `element()`, `expression()`, `attr()`, `env()`, `javascript:`, quotes, backslash escapes or `!important`. Only these functions are allowed: color functions, gradients, `var`, `calc`, `min`, `max`, `clamp`, transforms, filters, `cubic-bezier`, `steps`, `repeat`, `minmax`, `fit-content`.
* `position` may be `static`, `relative` or `absolute` (never `fixed` or `sticky`). `z-index` must be `auto` or between -10 and 10. `content` may only be `""` or `none`.
* Protected elements (`.qs-store` itself, `.qs-footer`, `.qs-footer-brand`, `.qs-footer-credit`, `.qs-footer-legal`, `.qs-footer-legal-link`, `.qs-buyer-notice`, `.qs-overlay`, `.qs-modal`, `.qs-modal-actions`, `.qs-drawer-wrap`, `.qs-drawer`, `.qs-banner`, `.qs-notice`, `.qs-err`, `.qs-motd`) accept only cosmetic properties: colors, backgrounds, borders, radius, shadows, padding, font weight and style, letter spacing, text transform and decoration, and transitions. On them `transparent`, `var()`, `-webkit-text-fill-color` and `background-clip` are rejected, padding is at most 64px (4em), border widths at most 16px, outlines at most 8px, shadows at most 120px and letter spacing between -2px and 8px (-0.1em and 0.5em). `.qs-store` itself also refuses `backdrop-filter`. The parts inside the MOTD (`.qs-motd-title`, `.qs-motd-body` and the others below) are not protected, so you can size and lay them out.
* A selector may not reach inside a protected element: `.qs-store .qs-footer a` or `.qs-store .qs-buyer-notice a` are rejected. The one exception is a heading directly inside the modal or the cart drawer (`.qs-store .qs-modal h3`, `.qs-store .qs-drawer h3`), which accepts only `text-transform`, `letter-spacing`, `font-weight`, `font-style` and `text-shadow`.
* The wrapper and the sections (`.qs-wrap`, `.qs-section`, `.qs-section-<id>`, `.qs-catalog`, `.qs-catalog-main`) may not set `display`, `visibility`, `opacity`, `transform`, `filter`, `overflow`, `max-height`, `position`, `z-index`, masks or `mix-blend-mode`.
* On `::before` and `::after`, sizes, offsets, margins and transforms are limited to 1200px, 200%, 40em or 100vw/vh, and `var()` and `calc()` are not allowed there. Outlines are limited everywhere (at most 8px wide, offset -4px to 8px).
* The footer, the cart button, the cart drawer and the checkout and voucher dialogs live in a platform layer outside `.qs-wrap`. Your rules that do not name them directly reach that layer only with colors, backgrounds, borders, radius, bounded shadows and outlines, font weight, style and size (11px to 40px), letter spacing, text transform and decoration and transitions; `display: none` is kept only for `::before` and `::after`. quickshop adds a protection stylesheet after your CSS that keeps the legal links, the buyer notice, the dialog fields and buttons and the cart total visible, readable and clickable.
* Only printable ASCII is accepted. Limits: 64 KB, 400 rules, 2000 declarations, 12 selectors per rule, 300 characters per selector, 600 characters per value.

The token CSS is generated before your custom CSS, so a rule in `style.css` wins over a token with the same specificity. The bundled themes repeat their color variables at the top of `style.css` so that older quickshop versions, which only read `style.css`, still show the right colors. Keep those values equal to the tokens, or leave them out.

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
        div.qs-grid > div.qs-card > .qs-card-media (.qs-ph, .qs-price-badge), .qs-card-body (.qs-card-name, .qs-card-price, .qs-buy)
        div.qs-empty
        button.qs-btn, button.qs-btn-ghost, .qs-add, .qs-qty, input.qs-input, p.qs-err
      div.qs-top                  section "topBuyers": h2, .qs-top-grid > .qs-top-card.qs-rank-N > .qs-head (.qs-rank), .qs-top-name, .qs-top-amt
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
`.qs-grid` `.qs-card` `.qs-card-media` `.qs-ph` `.qs-card-body` `.qs-card-name` `.qs-card-price` `.qs-price-badge` `.qs-buy`
`.qs-btn` `.qs-btn-ghost` `.qs-add` `.qs-qty` `.qs-empty` `.qs-banner` `.qs-notice` `.qs-err`
`.qs-fab` `.qs-fab-badge` `.qs-drawer-wrap` `.qs-drawer` `.qs-line` `.qs-line-name` `.qs-remove` `.qs-total`
`.qs-overlay` `.qs-modal` `.qs-modal-actions` `.qs-input`
`.qs-top` `.qs-top-grid` `.qs-top-card` `.qs-head` `.qs-rank` `.qs-rank-1` `.qs-rank-2` `.qs-rank-3` `.qs-rank-4` `.qs-rank-5` `.qs-top-name` `.qs-top-amt`
`.qs-footer` `.qs-footer-brand` `.qs-footer-credit` `.qs-footer-legal` `.qs-footer-legal-link` `.qs-buyer-notice`

`.qs-footer-legal` (links to the terms, privacy and cookie policies) and `.qs-buyer-notice` (in the checkout modal) are rendered only when the platform publishes its legal documents. Themes may style them but may not hide or move them.

The CI check in `.github/scripts/validate-themes.mjs` runs the same schema and CSS checker as quickshop (copies in `.github/scripts/vendor/`, kept identical to quickshop `src/lib/theme-contract.js`, `theme-css.js` and `theme-schema.js` with relative imports). Changes under `.github/` need a review by the code owners (`.github/CODEOWNERS`).

`.qs-motd` holds the shop message of the day. The shop owner writes it in the dashboard and quickshop renders it, so themes only style it and never create it. Every part is optional and missing parts are not rendered. Links always open in a new tab, and `em` is not an allowed element selector, so style italic text through `.qs-motd-body` or `.qs-motd-notice`. The default styling reads `--qs-card`, `--qs-border`, `--qs-radius`, `--qs-accent-2`, `--qs-success`, `--qs-warning` and `--qs-danger`, and `components.notice.variant` (`data-notice`) also applies to `.qs-motd-highlight`. `.qs-glow` is set on the root when `shadow.button` is `glow`; `.qs-anim` when `motion.entrance` is true.

### Data attributes on the root

| Attribute | Values | Source |
|-----------|--------|--------|
| `data-header` | `classic`, `centered`, `minimal` | `layout.header.style` |
| `data-sticky` | `true`, `false` | `layout.header.sticky` (set only when true) |
| `data-hero` | `gradient`, `minimal`, `banner`, `split` | `layout.hero.style` |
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
| `data-m-cols` | `1`, `2` | `responsive.mobile.columns` (absent for `auto`) |
| `data-m-header` | `classic`, `centered`, `minimal` | `responsive.mobile.headerStyle` (absent for `inherit`) |
| `data-section` | `motd`, `categories`, `products`, `topBuyers`, `network`, `info` | on each `section.qs-section` |
| `data-tone` | `info`, `success`, `warning`, `danger` | on `.qs-motd-highlight`, chosen by the shop owner |

### CSS variables

The tokens become these custom properties on `.qs-store`:

| Variable | Token |
|----------|-------|
| `--qs-bg`, `--qs-fg`, `--qs-muted`, `--qs-card`, `--qs-border` | `colors.bg`, `fg`, `muted`, `card`, `border` |
| `--qs-accent`, `--qs-accent-2`, `--qs-accent-fg` | `colors.accent`, `accent2`, `accentFg` |
| `--qs-success`, `--qs-warning`, `--qs-danger` | `colors.success`, `warning`, `danger` |
| `--qs-radius`, `--qs-btn-radius`, `--qs-input-radius` | `radius.card`, `button`, `input` |
| `--qs-font`, `--qs-font-size` | `typography.family`, `baseSize` |
| `--qs-heading-weight`, `--qs-heading-tracking` | `typography.headingWeight`, `letterSpacing` |
| `--qs-card-shadow`, `--qs-btn-shadow` | `shadow.card`, `shadow.button` |
| `--qs-grid-gap` | `layout.products.gap` |

## Version 1 themes

Themes without `schemaVersion` use the original format: `name`, `author`, `version`, `description`, an optional `config` (`hero`, `columns`, `cardStyle`, `glow`, `animate`) and a required `style.css`. They keep working: quickshop maps them to version 2 (`hero` gradient stays `gradient`, anything else becomes `minimal`; `columns` 2 and 4 are kept, anything else becomes 3; `cardStyle` glass stays `glass`, anything else becomes `solid`; `glow` maps to `shadow.button`; `animate` maps to `motion.entrance`). Their `style.css` must pass the same checker, except that selectors without the `.qs-store` prefix are scoped under it automatically. New themes should use version 2.

## Previews

Every theme in this repository ships a `previews` folder with screenshots of the same demo shop, taken at the same moment and place, so themes compare one to one in the theme store:

```
themes/<theme-id>/
  previews/
    01.png
    02.png
    03.png
    04.png    optional
    05.png    optional
  preview.svg optional cover for older quickshop versions
```

The folder is found by convention (there is no manifest): quickshop lists the repository at the pinned commit, takes `previews/01.png` onwards and stores their raw GitHub URLs at that commit. Rules:

* 3 to 5 files named `01.png` to `05.png`, numbered from `01.png` without gaps. No other files belong in the folder.
* Each file is a real PNG, at most 1 MB, each side 200 to 4096 px.
* The number is the scene. `01.png` is always the cover.
* If any file breaks a rule, quickshop ignores the whole folder, reports why and falls back to `preview.svg` or `preview.png`.

### Scenes

| File | Scene | Viewport | What it shows |
|------|-------|----------|---------------|
| `01.png` | `hero` | 1440x900 | Top of the page: header, hero, server address and player count. |
| `02.png` | `catalog` | 1440x900 | The catalog showing all items, scrolled to the products section, with the mouse over the first product card. |
| `03.png` | `motd` | 1440x900 | Scrolled to the message of the day (highlight, title, body, notice, link) with the category navigation below it. |
| `04.png` | `checkout` | 1440x900 | One item in the cart and the checkout step open: inputs (username filled in, promo code empty), buttons and the buyer notice. |
| `05.png` | `mobile` | 390x844 at 2x (780x1688 px) | Top of the page on a phone. |

The demo shop is the same for every theme (Blockhaven Network, 6 products in 3 categories, a MOTD and 5 top buyers). Animations and transitions are off, the clock is frozen and the mouse is moved away except in scene 02.

### Generating previews

quickshop has a dev tool that renders the demo shop with your local theme files and saves the scenes: `scripts/theme-previews.mjs` in the quickshop app. It never runs in production.

1. Start quickshop locally in development mode with `THEME_PREVIEW_DIR` set to the absolute path of this repository's `themes` folder, for example `THEME_PREVIEW_DIR=/path/to/quickshop-themes/themes npx next dev -p 3201`. The capture page `/shop/theme-preview/capture/<theme-id>` only exists while that variable is set, never on Vercel and never when `NODE_ENV` is `production` (so not under `next start`). It renders demo data only.
2. Run `node scripts/theme-previews.mjs --base http://127.0.0.1:3201 --themes /path/to/quickshop-themes/themes --only <theme-id> --cover` from the quickshop folder. `--cover` also writes `preview.svg` from your tokens. `--scenes 1,5` captures only some scenes.
3. The script needs Playwright with Chromium. It is not a quickshop dependency: point `PLAYWRIGHT_MODULE` (or `--playwright`) at an installed `playwright` or `playwright-core` module, for example one installed outside the app with `npm install --prefix "$HOME/.cache/qs-playwright" playwright`, `"$HOME/.cache/qs-playwright/node_modules/.bin/playwright" install chromium` and `PLAYWRIGHT_MODULE="$HOME/.cache/qs-playwright/node_modules/playwright/index.mjs"`. The app's `package.json` and lockfile stay untouched. When `sharp` is available (Next.js installs it) the PNGs are recompressed.

Themes submitted from the theme editor arrive with a generated `preview.svg` only, because screenshots cannot be taken on the server. Before publishing a submission, the reviewer checks out the pull request branch, runs the script for that theme and commits the `previews` folder to the branch.

## Preview image (single file)

`preview.svg` or `preview.png` is used as the cover when a theme has no `previews` folder, and by quickshop versions that do not read the folder (quickshop uses the first one that exists, in that order). A 640x400 mockup of the store in your colors works well; the script above generates one with `--cover`.

Limits: at most 512 KB. A PNG must be a real PNG file. An SVG must be a plain image: no scripts, event handlers, `foreignObject`, `use`, external links or references, `data:` URLs or DOCTYPE and ENTITY declarations. Gradient references such as `fill="url(#glow)"` are fine. An invalid preview is ignored and the theme syncs without one.

## Sync and removal

quickshop syncs the repository at a pinned commit when the sync endpoint is called by the workflow in `.github/workflows/sync.yml`. A theme removed from the repository is marked retired instead of deleted: shops already using it keep it, and it is hidden from everyone else. Premium themes are decided by quickshop, not by this repository, and are checked again every time a store is rendered.
