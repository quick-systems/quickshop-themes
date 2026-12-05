import { DEFAULT_PALETTE_ID, ENUMS, FONT_STACKS, MAX_PALETTES, PALETTE_ID, SECTION_IDS } from "./theme-contract.mjs";
import { checkCustomCss, legacyThemeCss, safeColor, safeThemeConfig } from "./theme-css.mjs";

export const THEME_SCHEMA_VERSION = 2;

export const THEME_LIMITS = {
  name: 100,
  author: 100,
  version: 32,
  description: 500,
  tags: 8,
  tag: 24,
  color: 64,
  paletteName: 40,
  palettes: MAX_PALETTES,
  customCss: 64 * 1024,
};

const SEMVER = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})(-[0-9a-z.-]{1,20})?$/i;
const TAG = /^[a-z0-9][a-z0-9-]{0,23}$/;
const SUBMISSION_ID = /^[a-z0-9]{8,40}$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNCTIONAL = /^(rgb|rgba|hsl|hsla)\(\s*[0-9.]{1,6}(deg|%)?\s*[,\s]\s*[0-9.]{1,6}%?\s*[,\s]\s*[0-9.]{1,6}%?\s*([,/]\s*[0-9.]{1,6}%?\s*)?\)$/i;
const NAMED_COLORS = new Set(["transparent", "white", "black", "currentcolor"]);
export const COLOR_KEYS = ["bg", "fg", "muted", "card", "border", "accent", "accent2", "accentFg", "success", "warning", "danger", "elevated", "focus"];
const DERIVED_COLORS = { elevated: "card", focus: "accent2" };

export const defaults = Object.freeze({
  schemaVersion: 2,
  meta: { name: "Default", author: "quickshop", version: "1.0.0", description: "", tags: [] },
  tokens: {
    colors: {
      bg: "#0b0b0f",
      fg: "#fff",
      muted: "#9a9aa6",
      card: "#15151b",
      border: "rgba(255,255,255,.08)",
      accent: "#611aa8",
      accent2: "#a855f7",
      accentFg: "#fff",
      success: "#22c55e",
      warning: "#f59e0b",
      danger: "#f87171",
    },
    typography: { family: "system", baseSize: 16, headingWeight: 900, letterSpacing: -0.03 },
    radius: { card: 16, button: 12, input: 12 },
    shadow: { card: "none", button: "glow" },
    spacing: { scale: "normal" },
    motion: { entrance: true },
  },
  layout: {
    header: { style: "centered", sticky: false },
    hero: { style: "gradient" },
    products: { columns: 3, gap: 18, cardStyle: "solid" },
    navigation: { style: "cards" },
    footer: { style: "simple" },
    sections: ["info", "network", "motd", "products", "categories", "topBuyers"],
    banners: { style: "inline" },
  },
  components: {
    button: { variant: "solid", shape: "rounded" },
    input: { style: "filled" },
    productCard: { variant: "classic", showPriceBadge: false },
    badge: { style: "solid" },
    notice: { variant: "soft" },
  },
  responsive: { breakpoint: 640, mobile: { columns: "auto", headerStyle: "inherit" } },
  customCss: "",
});

const isPlain = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function bad(errors, path, message) {
  errors.push({ path, message });
  return undefined;
}

function text(max, { min = 0, pattern, message } = {}) {
  return (value, path, errors) => {
    if (typeof value !== "string") return bad(errors, path, "must be a string");
    const trimmed = value.trim();
    if (trimmed.length < min) return bad(errors, path, min === 1 ? "must not be empty" : `must be at least ${min} characters`);
    if (trimmed.length > max) return bad(errors, path, `must be at most ${max} characters`);
    if (/[\u0000-\u001f\u007f<>]/.test(trimmed)) return bad(errors, path, "contains characters that are not allowed");
    if (pattern && !pattern.test(trimmed)) return bad(errors, path, message ?? "has an invalid format");
    return trimmed;
  };
}

function oneOf(values) {
  return (value, path, errors) => {
    if (!values.includes(value)) return bad(errors, path, `must be one of ${values.map((v) => JSON.stringify(v)).join(", ")}`);
    return value;
  };
}

function integer(min, max) {
  return (value, path, errors) => {
    if (!Number.isInteger(value) || value < min || value > max) return bad(errors, path, `must be a whole number from ${min} to ${max}`);
    return value;
  };
}

function decimal(min, max) {
  return (value, path, errors) => {
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
      return bad(errors, path, `must be a number from ${min} to ${max}`);
    }
    return Math.round(value * 1000) / 1000;
  };
}

function boolean() {
  return (value, path, errors) => {
    if (typeof value !== "boolean") return bad(errors, path, "must be true or false");
    return value;
  };
}

function color() {
  return (value, path, errors) => {
    if (typeof value !== "string" || value.length > THEME_LIMITS.color) return bad(errors, path, "must be a color string");
    const trimmed = value.trim();
    if (HEX.test(trimmed) || FUNCTIONAL.test(trimmed) || NAMED_COLORS.has(trimmed.toLowerCase())) return trimmed;
    return bad(errors, path, "must be a hex, rgb(), rgba(), hsl() or hsla() color");
  };
}

function list(item, { max, min = 0, unique = false, required = [] }) {
  return (value, path, errors) => {
    if (!Array.isArray(value)) return bad(errors, path, "must be a list");
    if (value.length < min || value.length > max) return bad(errors, path, `must have ${min} to ${max} entries`);
    const out = [];
    value.forEach((entry, index) => {
      const checked = item(entry, `${path}[${index}]`, errors);
      if (checked === undefined) return;
      if (unique && out.includes(checked)) errors.push({ path: `${path}[${index}]`, message: "is listed twice" });
      else out.push(checked);
    });
    for (const needed of required) {
      if (!value.includes(needed)) errors.push({ path, message: `must include ${JSON.stringify(needed)}` });
    }
    return out;
  };
}

function object(shape, { required = [] } = {}) {
  return (value, path, errors) => {
    if (!isPlain(value)) return bad(errors, path, "must be an object");
    const out = {};
    for (const key of Object.keys(value)) {
      const keyPath = path ? `${path}.${key}` : key;
      if (!Object.hasOwn(shape, key)) {
        errors.push({ path: keyPath, message: "is not a known key" });
        continue;
      }
      const checked = shape[key](value[key], keyPath, errors);
      if (checked !== undefined) out[key] = checked;
    }
    for (const key of required) {
      if (!Object.hasOwn(value, key)) errors.push({ path: path ? `${path}.${key}` : key, message: "is required" });
    }
    return out;
  };
}

function colors() {
  return object(Object.fromEntries(COLOR_KEYS.map((key) => [key, color()])));
}

function palettes() {
  const entry = object(
    {
      id: text(24, { min: 1, pattern: PALETTE_ID, message: "must be lowercase letters, digits and hyphens, starting with a letter or digit" }),
      name: text(THEME_LIMITS.paletteName, { min: 1 }),
      scheme: oneOf(ENUMS.colorScheme),
      colors: colors(),
    },
    { required: ["id", "name", "scheme", "colors"] }
  );
  return (value, path, errors) => {
    if (!Array.isArray(value)) return bad(errors, path, "must be a list");
    if (value.length < 1 || value.length > MAX_PALETTES) return bad(errors, path, `must have 1 to ${MAX_PALETTES} entries`);
    const out = [];
    const seen = new Set();
    value.forEach((item, index) => {
      const itemPath = `${path}[${index}]`;
      const before = errors.length;
      const checked = entry(item, itemPath, errors);
      if (errors.length > before || !checked) return;
      if (checked.id === DEFAULT_PALETTE_ID) return errors.push({ path: `${itemPath}.id`, message: `"${DEFAULT_PALETTE_ID}" is reserved for tokens.colors` });
      if (seen.has(checked.id)) return errors.push({ path: `${itemPath}.id`, message: "is listed twice" });
      seen.add(checked.id);
      out.push(checked);
    });
    return out;
  };
}

function customCss() {
  return (value, path, errors) => {
    if (typeof value !== "string") return bad(errors, path, "must be a string");
    if (value.length > THEME_LIMITS.customCss) return bad(errors, path, "must be at most 64 KB");
    const checked = checkCustomCss(value);
    if (!checked.ok) {
      for (const message of checked.errors) errors.push({ path, message });
      return undefined;
    }
    return checked.css;
  };
}

const SCHEMA = object(
  {
    schemaVersion: oneOf([THEME_SCHEMA_VERSION]),
    meta: object(
      {
        name: text(THEME_LIMITS.name, { min: 1 }),
        author: text(THEME_LIMITS.author),
        version: text(THEME_LIMITS.version, { pattern: SEMVER, message: "must be a semantic version like 1.2.0" }),
        description: text(THEME_LIMITS.description),
        tags: list(text(THEME_LIMITS.tag, { pattern: TAG, message: "must be lowercase letters, digits and hyphens" }), { max: THEME_LIMITS.tags, unique: true }),
        submissionId: text(40, { pattern: SUBMISSION_ID, message: "must be a quickshop submission id" }),
      },
      { required: ["name"] }
    ),
    tokens: object({
      colors: colors(),
      palette: object({ name: text(THEME_LIMITS.paletteName, { min: 1 }), scheme: oneOf(ENUMS.colorScheme) }),
      typography: object({
        family: oneOf(Object.keys(FONT_STACKS)),
        headingFamily: oneOf(Object.keys(FONT_STACKS)),
        baseSize: integer(12, 20),
        headingWeight: oneOf([400, 500, 600, 700, 800, 900]),
        letterSpacing: decimal(-0.05, 0.1),
      }),
      radius: object({ card: integer(0, 40), button: integer(0, 40), input: integer(0, 40) }),
      shadow: object({ card: oneOf(ENUMS.shadow), button: oneOf(ENUMS.buttonShadow) }),
      spacing: object({ scale: oneOf(ENUMS.spacing) }),
      motion: object({ entrance: boolean(), level: oneOf(ENUMS.motionLevel) }),
    }),
    layout: object({
      header: object({ style: oneOf(ENUMS.headerStyle), sticky: boolean() }),
      hero: object({ style: oneOf(ENUMS.heroStyle) }),
      products: object({ columns: oneOf([2, 3, 4]), gap: integer(8, 32), cardStyle: oneOf(ENUMS.cardStyle), layout: oneOf(ENUMS.productsLayout) }),
      navigation: object({ style: oneOf(ENUMS.navigation) }),
      footer: object({ style: oneOf(ENUMS.footerStyle) }),
      sections: list(oneOf(SECTION_IDS), { min: 1, max: SECTION_IDS.length, unique: true, required: ["products"] }),
      banners: object({ style: oneOf(ENUMS.bannerStyle) }),
    }),
    components: object({
      button: object({ variant: oneOf(ENUMS.buttonVariant), shape: oneOf(ENUMS.buttonShape) }),
      input: object({ style: oneOf(ENUMS.inputStyle) }),
      productCard: object({ variant: oneOf(ENUMS.productCardVariant), showPriceBadge: boolean() }),
      badge: object({ style: oneOf(ENUMS.badgeStyle) }),
      notice: object({ variant: oneOf(ENUMS.noticeVariant) }),
    }),
    responsive: object({
      breakpoint: oneOf(ENUMS.breakpoints),
      mobile: object({ columns: oneOf(["auto", ...ENUMS.mobileColumns]), headerStyle: oneOf(["inherit", ...ENUMS.headerStyle]) }),
    }),
    palettes: palettes(),
    customCss: customCss(),
  },
  { required: ["schemaVersion", "meta"] }
);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function merge(base, extra) {
  if (!isPlain(base) || !isPlain(extra)) return extra === undefined ? clone(base) : clone(extra);
  const out = clone(base);
  for (const [key, value] of Object.entries(extra)) out[key] = isPlain(value) && isPlain(out[key]) ? merge(out[key], value) : clone(value);
  return out;
}

export function defaultTheme() {
  return clone(defaults);
}

export function validateTheme(input) {
  const errors = [];
  if (!isPlain(input)) return { ok: false, theme: null, errors: [{ path: "", message: "theme must be a JSON object" }] };
  if (input.schemaVersion === undefined || input.schemaVersion === 1) {
    return { ok: false, theme: null, errors: [{ path: "schemaVersion", message: "must be 2; convert version 1 themes with toV2()" }] };
  }
  const checked = SCHEMA(input, "", errors);
  if (errors.length) return { ok: false, theme: null, errors };
  return { ok: true, theme: merge(defaults, checked), errors: [] };
}

function legacyText(value, max) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;
}

export function convertV1(v1, { name } = {}) {
  const source = isPlain(v1) ? v1 : {};
  const notes = [];
  const config = safeThemeConfig(source.config) ?? {};
  const meta = { name: legacyText(source.name, THEME_LIMITS.name) || legacyText(name, THEME_LIMITS.name) || "Untitled" };
  const author = legacyText(source.author, THEME_LIMITS.author);
  if (author && !/[<>\u0000-\u001f]/.test(author)) meta.author = author;
  const version = legacyText(source.version, THEME_LIMITS.version);
  if (version && SEMVER.test(version)) meta.version = version;
  else if (version) notes.push("version is not a semantic version and was dropped");
  const description = legacyText(source.description, THEME_LIMITS.description);
  if (description && !/[<>\u0000-\u001f]/.test(description)) meta.description = description;

  const colors = {};
  const legacy = isPlain(source.colors) ? source.colors : null;
  if (legacy) {
    const set = (key, value) => {
      const color = safeColor(value);
      if (color && color.length <= THEME_LIMITS.color) colors[key] = color;
    };
    set("bg", legacy.root?.bg);
    set("card", legacy.product?.bg || legacy.root?.section);
    set("accent", legacy.product?.["btn:primary"] || legacy.header?.button);
    set("accent2", legacy.product?.["btn:secondary"]);
  }

  const theme = {
    schemaVersion: THEME_SCHEMA_VERSION,
    meta,
    tokens: {
      shadow: { button: config.glow === false ? "none" : "glow" },
      motion: { entrance: config.animate !== false },
    },
    layout: {
      hero: { style: config.hero === undefined || config.hero === "gradient" ? "gradient" : "minimal" },
      products: {
        columns: config.columns === 2 || config.columns === 4 ? config.columns : 3,
        cardStyle: config.cardStyle === "glass" ? "glass" : "solid",
      },
    },
  };
  if (Object.keys(colors).length) theme.tokens.colors = colors;

  if (typeof source.css === "string" && source.css) {
    const checked = legacyThemeCss(source.css);
    if (checked.ok) {
      if (checked.css) theme.customCss = checked.css;
    } else {
      notes.push(...checked.errors.map((message) => `css: ${message}`));
    }
  }

  const result = validateTheme(theme);
  if (!result.ok) {
    const fallback = validateTheme({ schemaVersion: THEME_SCHEMA_VERSION, meta: { name: "Untitled" } });
    return { theme: fallback.theme, notes: [...notes, ...result.errors.map((e) => `${e.path}: ${e.message}`)], cssDropped: true };
  }
  return { theme: result.theme, notes, cssDropped: typeof source.css === "string" && Boolean(source.css) && !theme.customCss };
}

export function toV2(v1, options) {
  if (isPlain(v1) && v1.schemaVersion === THEME_SCHEMA_VERSION) return v1;
  return convertV1(v1, options).theme;
}

export function themeFromData(data) {
  if (!isPlain(data)) return defaultTheme();
  if (data.schemaVersion === THEME_SCHEMA_VERSION && isPlain(data.definition)) {
    const result = validateTheme(data.definition);
    if (result.ok) return result.theme;
    const rest = { ...data.definition };
    delete rest.customCss;
    const retry = validateTheme(rest);
    return retry.ok ? retry.theme : defaultTheme();
  }
  return convertV1(data).theme;
}

function baseColors(theme) {
  const out = { ...defaults.tokens.colors };
  const own = isPlain(theme?.tokens?.colors) ? theme.tokens.colors : {};
  for (const key of COLOR_KEYS) if (typeof own[key] === "string" && own[key]) out[key] = own[key];
  return out;
}

function resolveColors(base, own = {}) {
  const out = {};
  for (const key of COLOR_KEYS) {
    if (Object.hasOwn(DERIVED_COLORS, key)) continue;
    out[key] = typeof own[key] === "string" && own[key] ? own[key] : base[key];
  }
  for (const [key, from] of Object.entries(DERIVED_COLORS)) {
    if (typeof own[key] === "string" && own[key]) out[key] = own[key];
    else if (typeof own[from] === "string" && own[from]) out[key] = out[from];
    else out[key] = base[key] ?? out[from];
  }
  return out;
}

function raised(base, own) {
  if (typeof own.elevated === "string" && own.elevated) return true;
  return !(typeof own.card === "string" && own.card) && typeof base.elevated === "string" && Boolean(base.elevated);
}

export function themePalettes(theme) {
  const base = baseColors(theme);
  const meta = isPlain(theme?.tokens?.palette) ? theme.tokens.palette : {};
  const list = [
    {
      id: DEFAULT_PALETTE_ID,
      name: typeof meta.name === "string" && meta.name ? meta.name : "Default",
      scheme: ENUMS.colorScheme.includes(meta.scheme) ? meta.scheme : null,
      colors: resolveColors(base),
      raised: raised(base, {}),
    },
  ];
  const extra = Array.isArray(theme?.palettes) ? theme.palettes : [];
  for (const palette of extra.slice(0, MAX_PALETTES)) {
    if (!isPlain(palette) || typeof palette.id !== "string" || !PALETTE_ID.test(palette.id) || palette.id === DEFAULT_PALETTE_ID) continue;
    if (list.some((item) => item.id === palette.id)) continue;
    list.push({
      id: palette.id,
      name: typeof palette.name === "string" && palette.name ? palette.name : palette.id,
      scheme: ENUMS.colorScheme.includes(palette.scheme) ? palette.scheme : null,
      colors: resolveColors(base, isPlain(palette.colors) ? palette.colors : {}),
      raised: raised(base, isPlain(palette.colors) ? palette.colors : {}),
    });
  }
  return list;
}

export function hasPalette(theme, id) {
  return typeof id === "string" && id !== DEFAULT_PALETTE_ID && themePalettes(theme).some((palette) => palette.id === id);
}

export function resolvePalette(theme, id) {
  const list = themePalettes(theme);
  return list.find((palette) => palette.id === id) ?? list[0];
}

export function applyPalette(theme, id) {
  if (!isPlain(theme) || !Array.isArray(theme.palettes) || !theme.palettes.length) return theme;
  const palette = resolvePalette(theme, id);
  const out = clone(theme);
  if (palette.id !== DEFAULT_PALETTE_ID) out.tokens = { ...out.tokens, colors: { ...palette.colors } };
  out.activePalette = { id: palette.id, name: palette.name, scheme: palette.scheme, raised: palette.raised };
  return out;
}

const SWATCH_KEYS = ["bg", "card", "fg", "accent", "accent2"];

export function paletteSummary(theme) {
  return themePalettes(theme).map((palette) => ({
    id: palette.id,
    name: palette.name,
    scheme: palette.scheme,
    swatch: Object.fromEntries(SWATCH_KEYS.map((key) => [key, palette.colors[key]])),
  }));
}

export function storedThemeData(theme, extra = {}) {
  return {
    schemaVersion: THEME_SCHEMA_VERSION,
    author: theme.meta.author ?? null,
    version: theme.meta.version ?? null,
    description: theme.meta.description || null,
    tags: theme.meta.tags ?? [],
    definition: theme,
    ...extra,
  };
}

export function formatThemeErrors(errors) {
  return errors.map((error) => (error.path ? `${error.path}: ${error.message}` : error.message));
}
