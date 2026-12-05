import { readdir, readFile, stat } from "node:fs/promises";
import { basename, join } from "node:path";

import { checkCustomCss, legacyThemeCss } from "./vendor/theme-css.mjs";
import { formatThemeErrors, validateTheme } from "./vendor/theme-schema.mjs";
import { COVER_FILE, MANIFEST_FILE, checkManifest, describePng, paletteIdsOf, parseManifest, requiredPreviewFiles, themeSourceHash } from "./vendor/theme-preview-manifest.mjs";

const ROOT = new URL("../../themes/", import.meta.url).pathname;
const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const MAX_CSS = 64 * 1024;
const MAX_JSON = 128 * 1024;
const MAX_PNG = 1024 * 1024;
const MAX_SVG = 512 * 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PREVIEW_NAME = /^0[1-5]\.png$/;
const PALETTE_FOLDER = "palettes";
const PALETTE_COVER = /^([a-z0-9][a-z0-9-]{0,23})\.png$/;
const MIN_SIDE = 200;
const MAX_SIDE = 4096;
const FORBIDDEN_CSS = /<|\\|@import|@namespace|@font-face|url\s*\(|image-set\s*\(|image\s*\(|cross-fade\s*\(|element\s*\(|expression\s*\(|-moz-binding|behavior\s*:|javascript:/i;
const FORBIDDEN_SVG = /<script|\son[a-z]+\s*=|<foreignObject|<!DOCTYPE|xlink:href\s*=\s*["']\s*(?!#)|\shref\s*=\s*["']\s*(?!#)|<use[\s>]/i;
const ALLOWED_FILES = new Set(["theme.json", "style.css", "preview.svg", "preview.png", "previews"]);

const errors = [];
const notes = [];
const fail = (file, message) => errors.push({ file, message });

function topLevelSelectors(css) {
  const selectors = [];
  let depth = 0;
  let buffer = "";
  for (const char of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (char === "{") {
      const head = buffer.trim();
      if (!head.startsWith("@")) selectors.push(head);
      depth += 1;
      buffer = "";
    } else if (char === "}") {
      depth = Math.max(0, depth - 1);
      buffer = "";
    } else {
      buffer += char;
    }
  }
  return selectors;
}

const ROOT_SELECTOR = /^\.qs-store(?![A-Za-z0-9_-])/;

async function readCss(file) {
  const info = await stat(file).catch(() => null);
  if (!info) {
    fail(file, "style.css is missing");
    return null;
  }
  if (info.size > MAX_CSS) {
    fail(file, `style.css is larger than ${MAX_CSS} bytes`);
    return null;
  }
  const css = await readFile(file, "utf8");
  if (FORBIDDEN_CSS.test(css)) fail(file, "style.css uses a forbidden construct (url, import, font-face, escapes, expressions or markup)");
  return css;
}

function checkSelectors(file, css) {
  for (const selector of topLevelSelectors(css)) {
    for (const part of selector.split(",")) {
      const trimmed = part.trim();
      if (trimmed && !ROOT_SELECTOR.test(trimmed)) fail(file, `selector "${trimmed.slice(0, 80)}" must start with .qs-store`);
    }
  }
}

function checkV2Css(file, css) {
  checkSelectors(file, css);
  const checked = checkCustomCss(css);
  for (const issue of checked.issues ?? []) fail(file, `line ${issue.line}, column ${issue.column}: ${issue.message}`);
}

function checkV1Css(file, css) {
  const checked = legacyThemeCss(css);
  for (const message of checked.errors ?? []) fail(file, message);
}

async function checkTheme(dir, slug) {
  const jsonFile = join(dir, "theme.json");
  const cssFile = join(dir, "style.css");
  const info = await stat(jsonFile).catch(() => null);
  if (!info) return fail(jsonFile, "theme.json is missing");
  if (info.size > MAX_JSON) return fail(jsonFile, `theme.json is larger than ${MAX_JSON} bytes`);
  let theme;
  try {
    theme = JSON.parse(await readFile(jsonFile, "utf8"));
  } catch (error) {
    return fail(jsonFile, `theme.json is not valid JSON: ${error.message}`);
  }
  if (!theme || typeof theme !== "object" || Array.isArray(theme)) return fail(jsonFile, "theme.json must be an object");
  const paletteIds = Array.isArray(theme.palettes) ? theme.palettes.map((palette) => palette?.id).filter((id) => typeof id === "string") : [];
  const css = await readCss(cssFile);
  if (theme.schemaVersion === 2) {
    const meta = theme.meta || {};
    if (typeof meta.author !== "string" || !meta.author.trim()) fail(jsonFile, "meta.author is required");
    if (typeof meta.version !== "string" || !/^\d+\.\d+\.\d+$/.test(meta.version)) fail(jsonFile, "meta.version must be semver, for example 1.0.0");
    if (css !== null && theme.customCss !== undefined) fail(jsonFile, "customCss is set in theme.json and style.css; keep only one");
    if (css !== null) checkV2Css(cssFile, css);
    const result = validateTheme(css === null ? theme : { ...theme, customCss: css });
    if (!result.ok) for (const message of formatThemeErrors(result.errors)) fail(jsonFile, message);
  } else if (theme.schemaVersion === undefined) {
    if (typeof theme.name !== "string" && typeof theme.author !== "string") fail(jsonFile, "a v1 theme.json needs at least name or author");
    if (css !== null) checkV1Css(cssFile, css);
    notes.push(`${slug}: v1 theme.json, consider converting to schemaVersion 2`);
  } else {
    fail(jsonFile, `unsupported schemaVersion ${theme.schemaVersion}`);
  }
  return paletteIds;
}

async function checkPaletteCovers(previewsDir, paletteIds) {
  const folder = join(previewsDir, PALETTE_FOLDER);
  const info = await stat(folder).catch(() => null);
  if (!info) return 0;
  if (!info.isDirectory()) {
    fail(folder, `previews/${PALETTE_FOLDER} must be a folder`);
    return 0;
  }
  let count = 0;
  for (const name of (await readdir(folder)).filter((entry) => !entry.startsWith("."))) {
    const file = join(folder, name);
    const match = PALETTE_COVER.exec(name);
    if (!match || match[1] === "default") {
      fail(file, "palette covers must be named <palette id>.png");
      continue;
    }
    if (!paletteIds.includes(match[1])) {
      fail(file, `palette cover ${name} does not match a palette id in theme.json`);
      continue;
    }
    await checkPng(file, await stat(file));
    count += 1;
  }
  return count;
}

async function checkPreviews(dir, slug, paletteIds = []) {
  const previewsDir = join(dir, "previews");
  const svg = join(dir, "preview.svg");
  const png = join(dir, "preview.png");
  const svgInfo = await stat(svg).catch(() => null);
  if (svgInfo) {
    if (svgInfo.size > MAX_SVG) fail(svg, `preview.svg is larger than ${MAX_SVG} bytes`);
    else if (FORBIDDEN_SVG.test(await readFile(svg, "utf8"))) fail(svg, "preview.svg contains scripts, handlers, external references or a DOCTYPE");
  }
  const pngInfo = await stat(png).catch(() => null);
  if (pngInfo) await checkPng(png, pngInfo);
  const list = await readdir(previewsDir).catch(() => null);
  if (list === null) {
    if (!svgInfo && !pngInfo) notes.push(`${basename(dir)}: no previews yet; the preview workflow renders them after the merge and the store lists the theme once they are ready`);
    return;
  }
  const images = list.filter((name) => !name.startsWith(".") && name !== PALETTE_FOLDER && name !== COVER_FILE && name !== MANIFEST_FILE);
  if (list.includes(COVER_FILE)) {
    const cover = join(previewsDir, COVER_FILE);
    await checkPng(cover, await stat(cover));
  }
  for (const name of images) if (!PREVIEW_NAME.test(name)) fail(join(previewsDir, name), "preview files must be named 01.png to 05.png");
  const valid = images.filter((name) => PREVIEW_NAME.test(name)).sort();
  if (valid.length < 3 || valid.length > 5) fail(previewsDir, `a previews folder needs 3 to 5 images, found ${valid.length}`);
  valid.forEach((name, index) => {
    if (name !== `0${index + 1}.png`) fail(join(previewsDir, name), "preview numbering must start at 01 without gaps");
  });
  for (const name of valid) {
    const file = join(previewsDir, name);
    await checkPng(file, await stat(file));
  }
  const covers = await checkPaletteCovers(previewsDir, paletteIds);
  const manifest = await checkPreviewManifest(dir, slug, list);
  notes.push(`${slug}: ${valid.length} previews${covers ? `, ${covers} palette covers` : ""}, previews ${manifest}`);
}

async function readOptional(file) {
  return readFile(file).catch((error) => (error.code === "ENOENT" ? null : Promise.reject(error)));
}

async function checkPreviewManifest(dir, slug, list) {
  const themeJson = await readOptional(join(dir, "theme.json"));
  if (!themeJson) return "missing";
  let definition;
  try {
    definition = JSON.parse(themeJson.toString("utf8"));
  } catch {
    return "missing";
  }
  const css = await readOptional(join(dir, "style.css"));
  const paletteIds = paletteIdsOf(definition);
  const sourceHash = themeSourceHash({ themeJson: themeJson.toString("utf8"), styleCss: css ? css.toString("utf8") : null });
  const raw = await readOptional(join(dir, "previews", MANIFEST_FILE));
  const manifest = raw ? parseManifest(raw.toString("utf8")) : null;
  if (raw && !manifest) {
    fail(join(dir, "previews", MANIFEST_FILE), "previews/manifest.json is not valid JSON");
    return "invalid";
  }
  const files = new Map();
  for (const spec of requiredPreviewFiles(paletteIds)) {
    const bytes = await readOptional(join(dir, "previews", spec.file));
    files.set(spec.file, bytes ? describePng(new Uint8Array(bytes)) : null);
  }
  const check = checkManifest(manifest, { slug, sourceHash, paletteIds, files, hasLegacyPreviews: list.includes("01.png") });
  if (check.status === "invalid" || (manifest && check.status === "incomplete")) {
    for (const problem of check.problems) fail(join(dir, "previews", problem.file ?? MANIFEST_FILE), problem.message);
  } else if (check.status !== "ready") {
    notes.push(`${slug}: previews are ${check.status}; the preview workflow renders them when the theme changes or when it is run by hand`);
  }
  return check.status;
}

async function checkPng(file, info) {
  if (info.size > MAX_PNG) return fail(file, `image is larger than ${MAX_PNG} bytes`);
  const bytes = await readFile(file);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE) || bytes.toString("latin1", 12, 16) !== "IHDR") return fail(file, "file is not a PNG image");
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if ([width, height].some((n) => n < MIN_SIDE || n > MAX_SIDE)) fail(file, `image is ${width}x${height}, each side must be ${MIN_SIDE} to ${MAX_SIDE} px`);
}

async function main() {
  const entries = await readdir(ROOT, { withFileTypes: true }).catch(() => []);
  const themes = entries.filter((entry) => entry.isDirectory());
  if (!themes.length) fail("themes", "no themes found");
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.name.startsWith(".")) fail(join("themes", entry.name), "only theme folders belong in themes/");
  }
  for (const entry of themes) {
    const slug = entry.name;
    const dir = join(ROOT, slug);
    if (!SLUG.test(slug)) fail(dir, "folder name must be lowercase letters, digits, dash or underscore");
    for (const name of await readdir(dir)) {
      if (!name.startsWith(".") && !ALLOWED_FILES.has(name)) fail(join(dir, name), "unexpected file in a theme folder");
    }
    const paletteIds = await checkTheme(dir, slug);
    await checkPreviews(dir, slug, paletteIds ?? []);
  }
  for (const note of notes) console.log(note);
  const root = new URL("../../", import.meta.url).pathname;
  for (const { file, message } of errors) {
    const relative = file.startsWith(root) ? file.slice(root.length) : file;
    console.log(`::error file=${relative}::${message}`);
  }
  console.log(`${themes.length} theme(s) checked, ${errors.length} error(s)`);
  if (errors.length) process.exit(1);
}

await main();
