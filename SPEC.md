# quickshop theme spec

A theme is a `style.css` that customises the storefront. Scope everything under
`.qs-store`.

## Variables (override these)

| Variable | Meaning | Default |
|----------|---------|---------|
| `--qs-bg` | Page background | `#0b0b0f` |
| `--qs-fg` | Main text | `#ffffff` |
| `--qs-muted` | Secondary text | `#9a9aa6` |
| `--qs-card` | Product card background | `#15151b` |
| `--qs-border` | Borders | `rgba(255,255,255,.08)` |
| `--qs-accent` | Buttons / primary accent | `#611aa8` |
| `--qs-accent-2` | Prices / secondary accent | `#a855f7` |
| `--qs-accent-fg` | Text on accent buttons | `#ffffff` |
| `--qs-radius` | Corner radius | `16px` |

### Minimal example

```css
.qs-store{
  --qs-bg:#0a0e1a;
  --qs-card:#111726;
  --qs-accent:#3b5bdb;
  --qs-accent-2:#748ffc;
}
```

## Classes (target for deeper changes)

`.qs-wrap` `.qs-header` `.qs-logo` `.qs-title` `.qs-sub` `.qs-grid` `.qs-card`
`.qs-card-icon` `.qs-card-name` `.qs-card-price` `.qs-btn` `.qs-footer`

Keep selectors under `.qs-store` (e.g. `.qs-store .qs-card{...}`).

## theme.json

```json
{
  "name": "Your Theme",
  "author": "you",
  "version": "1.0.0",
  "description": "One line about the look."
}
```

## Layout & motion (config)

`theme.json` can include a `config` object that controls layout and effects, not
just colours:

```json
"config": {
  "hero": "gradient",     // "gradient" (glow behind the header) or "minimal"
  "columns": 3,           // product grid density: 2, 3 or 4
  "cardStyle": "solid",   // "solid" or "glass" (translucent + blur)
  "glow": true,           // accent glow on buttons and card hover
  "animate": true         // entrance + hover animations
}
```

## Preview image

Add a `preview.svg` (or `preview.png`) in your theme folder - it's shown in the
theme store. A 640x400 mockup of the store in your colours works well; copy an
existing theme's `preview.svg` and recolour it.
