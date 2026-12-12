import { createHash } from "node:crypto";

import { MAX_PREVIEW_PNG_BYTES, PALETTE_FOLDER, PREVIEW_SCENES, pngSize, saneDimensions } from "./theme-previews.mjs";

export const MANIFEST_VERSION = 1;
export const PREVIEW_RENDERER_VERSION = 1;
export const MANIFEST_FILE = "manifest.json";
export const COVER_FILE = "cover.png";
export const COVER_SCENE = Object.freeze({ id: "cover", label: "Store cover", viewport: Object.freeze({ width: 1280, height: 800 }), scale: 1 });
export const PREVIEW_STATUSES = Object.freeze(["ready", "stale", "incomplete", "invalid", "missing", "legacy"]);
export const LISTABLE_STATUSES = Object.freeze(["ready", "stale", "legacy"]);
export const MAX_MANIFEST_BYTES = 64 * 1024;

const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const PALETTE_ID = /^[a-z0-9][a-z0-9-]{0,23}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const FILE = /^(cover\.png|0[1-5]\.png|palettes\/[a-z0-9][a-z0-9-]{0,23}\.png)$/;

const isPlain = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

export function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (isPlain(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

export function sha256Hex(input) {
  return createHash("sha256").update(input).digest("hex");
}

export function themeSourceHash({ themeJson, styleCss = null }) {
  let canonical;
  try {
    canonical = stableStringify(JSON.parse(String(themeJson)));
  } catch {
    canonical = `raw:${String(themeJson)}`;
  }
  const css = typeof styleCss === "string" ? styleCss.replace(/\r\n?/g, "\n") : "";
  return sha256Hex(`quickshop-preview-v${PREVIEW_RENDERER_VERSION}\n${canonical}\n${css}`);
}

export function paletteIdsOf(definition) {
  const list = Array.isArray(definition?.palettes) ? definition.palettes : [];
  return [...new Set(list.map((palette) => palette?.id).filter((id) => typeof id === "string" && id !== "default" && PALETTE_ID.test(id)))];
}

export function requiredPreviewFiles(paletteIds = []) {
  const files = [{ file: COVER_FILE, kind: "cover", scene: COVER_SCENE.id, device: "desktop", palette: "default" }];
  PREVIEW_SCENES.forEach((scene, index) => {
    files.push({ file: `0${index + 1}.png`, kind: "screenshot", scene: scene.id, device: scene.id === "mobile" ? "mobile" : "desktop", palette: "default" });
  });
  for (const id of paletteIds) files.push({ file: `${PALETTE_FOLDER}/${id}.png`, kind: "palette", scene: "hero", device: "desktop", palette: id });
  return files;
}

export function describePng(bytes) {
  if (!bytes || !bytes.byteLength) return { problem: "is empty" };
  if (bytes.byteLength > MAX_PREVIEW_PNG_BYTES) return { problem: `is larger than ${Math.round(MAX_PREVIEW_PNG_BYTES / 1024)} KB` };
  const size = pngSize(bytes);
  if (!size) return { problem: "is not a PNG image" };
  if (!saneDimensions(size)) return { problem: `has unusual dimensions ${size.width}x${size.height}` };
  return { width: size.width, height: size.height, bytes: bytes.byteLength, sha256: sha256Hex(bytes) };
}

export function buildManifest({ slug, version = null, paletteIds = [], sourceHash, generatedAt, renderer = null, files }) {
  if (!SLUG.test(String(slug))) throw new TypeError("invalid theme slug");
  if (!HEX64.test(String(sourceHash))) throw new TypeError("invalid source hash");
  const entries = requiredPreviewFiles(paletteIds).map((spec) => {
    const info = files.get(spec.file);
    if (!info || info.problem) throw new Error(`${spec.file} ${info?.problem ?? "is missing"}`);
    return { ...spec, width: info.width, height: info.height, bytes: info.bytes, sha256: info.sha256 };
  });
  return {
    manifestVersion: MANIFEST_VERSION,
    rendererVersion: PREVIEW_RENDERER_VERSION,
    theme: slug,
    slug,
    version: typeof version === "string" ? version.slice(0, 40) : null,
    status: "ready",
    generatedAt: new Date(generatedAt).toISOString(),
    renderer: typeof renderer === "string" ? renderer.slice(0, 120) : null,
    sourceHash,
    palettes: ["default", ...paletteIds],
    cover: COVER_FILE,
    files: entries,
  };
}

export function parseManifest(text) {
  if (typeof text !== "string" || !text || text.length > MAX_MANIFEST_BYTES) return null;
  try {
    const value = JSON.parse(text);
    return isPlain(value) ? value : null;
  } catch {
    return null;
  }
}

export function checkManifest(manifest, { slug, sourceHash, paletteIds = [], files = new Map(), hasLegacyPreviews = false }) {
  const problems = [];
  if (!manifest) {
    return { status: hasLegacyPreviews ? "legacy" : "missing", problems: [{ file: MANIFEST_FILE, message: "previews/manifest.json is missing" }], entries: [] };
  }
  if (manifest.manifestVersion !== MANIFEST_VERSION || manifest.slug !== slug || manifest.theme !== slug || !Array.isArray(manifest.files) || !HEX64.test(String(manifest.sourceHash))) {
    return { status: "invalid", problems: [{ file: MANIFEST_FILE, message: "previews/manifest.json is not a valid manifest for this theme" }], entries: [] };
  }
  const listed = new Map();
  for (const entry of manifest.files) {
    if (!isPlain(entry) || !FILE.test(String(entry.file)) || !HEX64.test(String(entry.sha256))) {
      return { status: "invalid", problems: [{ file: MANIFEST_FILE, message: "previews/manifest.json lists a file it should not" }], entries: [] };
    }
    listed.set(entry.file, entry);
  }
  const required = requiredPreviewFiles(paletteIds);
  let incomplete = false;
  let invalid = false;
  // Palettes added to or removed from theme.json since the render make the set
  // out of date, not broken: the next render draws the new palette covers.
  const rendered = Array.isArray(manifest.palettes) ? manifest.palettes : null;
  let palettesChanged = !rendered || rendered.join() !== ["default", ...paletteIds].join();
  for (const spec of required) {
    const entry = listed.get(spec.file);
    if (!entry && spec.kind === "palette" && !files.get(spec.file)) {
      palettesChanged = true;
      problems.push({ file: spec.file, message: `previews/${spec.file} is rendered with the next previews, the palette is newer than them` });
      continue;
    }
    if (!entry) {
      incomplete = true;
      problems.push({ file: spec.file, message: `previews/${spec.file} is not in the manifest` });
      continue;
    }
    const actual = files.get(spec.file);
    if (actual === undefined) continue;
    if (actual === null) {
      incomplete = true;
      problems.push({ file: spec.file, message: `previews/${spec.file} is missing` });
    } else if (actual.problem) {
      invalid = true;
      problems.push({ file: spec.file, message: `previews/${spec.file} ${actual.problem}` });
    } else if (actual.sha256 && actual.sha256 !== entry.sha256) {
      invalid = true;
      problems.push({ file: spec.file, message: `previews/${spec.file} does not match the manifest` });
    }
  }
  const status = invalid ? "invalid" : incomplete ? "incomplete" : palettesChanged || manifest.sourceHash !== sourceHash ? "stale" : "ready";
  if (status === "stale") problems.push({ file: MANIFEST_FILE, message: "the previews were made for an older version of this theme" });
  return { status, problems, entries: required.map((spec) => ({ ...spec, ...(listed.get(spec.file) ?? {}) })) };
}

export function previewReady(status) {
  return status === "ready";
}
