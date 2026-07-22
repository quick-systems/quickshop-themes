<p align="center">
  <img alt="quickshop banner" src="https://raw.githubusercontent.com/quick-systems/quickshop-themes/main/img/banner.png">
</p>

<h1 align="center">quickshop themes</h1>

<p align="center">
  Community <strong>CSS</strong> themes for <a href="https://quickshop.kotelek.dev">quickshop</a> storefronts.
</p>

## What a theme is

A quickshop storefront renders a fixed HTML structure and exposes a set of CSS
custom properties. A **theme is just CSS** that overrides those properties (and,
if you want, adds its own rules). See [SPEC.md](SPEC.md) for the full list of
variables and classes.

## Repo layout

```
themes/
  <your-theme-id>/
    theme.json    # metadata: name, author, version, description
    style.css     # your CSS (scope everything under .qs-store)
    preview.png   # optional preview image
```

The app syncs this folder into its database, so a merged theme becomes available
to every shop.

## Add a theme

1. [Fork](https://github.com/quick-systems/quickshop-themes/fork) this repo.
2. Create `themes/<your-theme-id>/` with a `theme.json` and a `style.css`
   (copy an existing theme like `midnight` as a starting point).
3. Keep every rule scoped under `.qs-store` so it can't leak out.
4. Open a pull request. Once merged it syncs automatically.

> Premium (Pro-only) themes are curated by the quickshop team and are not part of
> this public repo.
