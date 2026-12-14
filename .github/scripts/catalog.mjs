import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname;
const THEMES = join(ROOT, "themes");
const README = join(ROOT, "README.md");
const CATALOG = join(ROOT, "THEMES.md");
const FEATURED = 5;
const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/;

const clean = (value, max = 300) => String(value ?? "").replace(/[\r\n|<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

function addedAt(slug) {
  try {
    const out = execFileSync("git", ["log", "--diff-filter=A", "--format=%ct", "--", `themes/${slug}/theme.json`], { cwd: ROOT, encoding: "utf8" });
    const stamps = out.split("\n").filter(Boolean).map(Number);
    return stamps.length ? Math.min(...stamps) : Number.MAX_SAFE_INTEGER;
  } catch {
    return Number.MAX_SAFE_INTEGER;
  }
}

function layoutLine(theme) {
  const layout = theme.layout ?? {};
  const button = theme.components?.button ?? {};
  const products = layout.products ?? {};
  const cards = products.cardStyle ?? "solid";
  const list =
    products.layout === "list" ? `list of ${cards} rows` : products.layout === "feature" ? `featured item then ${cards} cards` : `${products.columns ?? 3} columns of ${cards} cards`;
  return [
    `${layout.header?.style ?? "classic"} header${layout.header?.sticky ? " (sticky)" : ""}`,
    `${layout.hero?.style ?? "none"} hero`,
    list,
    `${layout.navigation?.style ?? "tabs"} navigation`,
    `${button.shape ?? "rounded"} ${button.variant ?? "solid"} buttons`,
  ].join(", ");
}

function readThemes() {
  const out = [];
  for (const slug of readdirSync(THEMES).sort()) {
    if (!SLUG.test(slug)) continue;
    const file = join(THEMES, slug, "theme.json");
    if (!existsSync(file)) continue;
    let theme;
    try {
      theme = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      continue;
    }
    const meta = theme.meta ?? {};
    const cover = ["previews/01.png", "previews/cover.png", "preview.png", "preview.svg"].find((name) => existsSync(join(THEMES, slug, name)));
    const palettes = [clean(theme.tokens?.palette?.name, 40) || "Default", ...(Array.isArray(theme.palettes) ? theme.palettes.map((palette) => clean(palette?.name, 40)).filter(Boolean) : [])];
    out.push({
      slug,
      name: clean(meta.name, 60) || slug,
      author: clean(meta.author, 60) || "unknown",
      description: clean(meta.description),
      premium: Array.isArray(meta.tags) && meta.tags.includes("premium"),
      cover: cover ? `themes/${slug}/${cover}` : null,
      layout: layoutLine(theme),
      palettes,
      added: addedAt(slug),
    });
  }
  return out.sort((a, b) => b.added - a.added || a.slug.localeCompare(b.slug));
}

function row(theme, width) {
  const title = `**${theme.name}**${theme.premium ? " · Premium" : ""}<br>\`${theme.slug}\`<br><sub>by ${theme.author}</sub>`;
  const cover = theme.cover ? `<img src="${theme.cover}" alt="${theme.name} cover" width="${width}">` : "preview coming soon";
  const look = `${theme.description}<br><sub>${theme.layout}<br>palettes: ${theme.palettes.join(", ")}</sub>`;
  return `| ${title} | ${cover} | ${look} |`;
}

function table(themes, width) {
  return ["| Theme | Cover | Look and layout |", "|-------|-------|-----------------|", ...themes.map((theme) => row(theme, width))].join("\n");
}

const themes = readThemes();
const premium = themes.filter((theme) => theme.premium).length;
const summary = `${themes.length} themes, ${premium} of them premium (Pro and Network plans). Newest first.`;

const gallery = [
  "## Gallery",
  "",
  `${summary} The table shows the ${Math.min(FEATURED, themes.length)} newest; [see all ${themes.length} themes](THEMES.md).`,
  "",
  table(themes.slice(0, FEATURED), 320),
  "",
  `**[See all ${themes.length} themes →](THEMES.md)**`,
  "",
  "Every theme has five screenshots of the same demo shop at the same moments: `01` header and hero, `02` product grid with a hovered card, `03` message of the day and categories, `04` checkout, `05` mobile. Open a theme folder's `previews` to compare them one to one. This section and THEMES.md are updated automatically when a theme is added, changed or removed.",
  "",
].join("\n");

const readme = readFileSync(README, "utf8");
const start = readme.indexOf("## Gallery");
const end = readme.indexOf("\n## ", start + 1);
if (start < 0 || end < 0) throw new Error("README.md needs a ## Gallery section followed by another ## section");
const nextReadme = `${readme.slice(0, start)}${gallery}${readme.slice(end + 1)}`;

const catalog = [
  "# All quickshop themes",
  "",
  `${summary} Back to the [README](README.md).`,
  "",
  "Shop owners pick a theme in the quickshop theme store. Premium themes need the Pro or Network plan. Community themes come from the theme editor on the quickshop website or from pull requests to this repo.",
  "",
  table(themes, 280),
  "",
].join("\n");

let changed = false;
if (nextReadme !== readme) {
  writeFileSync(README, nextReadme);
  changed = true;
}
if (!existsSync(CATALOG) || readFileSync(CATALOG, "utf8") !== catalog) {
  writeFileSync(CATALOG, catalog);
  changed = true;
}
console.log(changed ? `catalog updated: ${themes.length} themes` : "catalog already up to date");
