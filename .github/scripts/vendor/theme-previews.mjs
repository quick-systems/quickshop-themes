export const PREVIEW_SCENES = Object.freeze([
  Object.freeze({ id: "hero", label: "Header and hero", viewport: Object.freeze({ width: 1440, height: 900 }), scale: 1 }),
  Object.freeze({ id: "catalog", label: "Product grid with a hovered card", viewport: Object.freeze({ width: 1440, height: 900 }), scale: 1 }),
  Object.freeze({ id: "motd", label: "Message of the day and categories", viewport: Object.freeze({ width: 1440, height: 900 }), scale: 1 }),
  Object.freeze({ id: "checkout", label: "Checkout with one item in the cart", viewport: Object.freeze({ width: 1440, height: 900 }), scale: 1 }),
  Object.freeze({ id: "mobile", label: "Mobile home", viewport: Object.freeze({ width: 390, height: 844 }), scale: 2 }),
]);

export const MIN_PREVIEWS = 3;
export const MAX_PREVIEWS = PREVIEW_SCENES.length;
export const MAX_PREVIEW_PNG_BYTES = 1024 * 1024;
export const PREVIEW_DIMENSIONS = Object.freeze({ min: 200, max: 4096 });

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FILE_RE = /^0([1-5])\.png$/;
const PALETTE_FILE_RE = /^([a-z0-9][a-z0-9-]{0,23})\.png$/;
export const PALETTE_FOLDER = "palettes";
const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const RAW_PREFIX = "https://raw.githubusercontent.com/";

export function previewFileName(index) {
  if (!Number.isInteger(index) || index < 0 || index >= MAX_PREVIEWS) throw new RangeError("preview index out of range");
  return `0${index + 1}.png`;
}

export function previewFolder(slug) {
  if (typeof slug !== "string" || !SLUG_RE.test(slug)) throw new TypeError("invalid theme slug");
  return `themes/${slug}/previews`;
}

export function previewPath(slug, index) {
  return `${previewFolder(slug)}/${previewFileName(index)}`;
}

export function sceneForFile(name) {
  const match = FILE_RE.exec(String(name ?? ""));
  return match ? PREVIEW_SCENES[Number(match[1]) - 1] : null;
}

export function pngSize(bytes) {
  if (!bytes || bytes.byteLength < 24) return null;
  if (!PNG_SIGNATURE.every((value, index) => bytes[index] === value)) return null;
  if (String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]) !== "IHDR") return null;
  const read = (offset) => ((bytes[offset] << 24) >>> 0) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];
  return { width: read(16), height: read(20) };
}

export function saneDimensions(size) {
  if (!size) return false;
  const { min, max } = PREVIEW_DIMENSIONS;
  return [size.width, size.height].every((n) => Number.isInteger(n) && n >= min && n <= max);
}

const PIPELINE_FILES = new Set(["cover.png", "manifest.json"]);

export function previewFilesFromTree(tree, slug) {
  if (!Array.isArray(tree) || typeof slug !== "string" || !SLUG_RE.test(slug)) return { files: [], problem: null };
  const prefix = `${previewFolder(slug)}/`;
  const names = tree
    .filter((entry) => entry && entry.type === "blob" && typeof entry.path === "string" && entry.path.startsWith(prefix))
    .map((entry) => entry.path.slice(prefix.length))
    .filter((name) => !name.startsWith(".") && !name.startsWith(`${PALETTE_FOLDER}/`) && !PIPELINE_FILES.has(name));
  if (!names.length) return { files: [], problem: null };
  const stray = names.filter((name) => !FILE_RE.test(name));
  if (stray.length) return { files: [], problem: `previews/${stray[0].slice(0, 40)} is not named 01.png to 05.png` };
  const sorted = [...new Set(names)].sort();
  if (sorted.some((name, index) => name !== previewFileName(index))) return { files: [], problem: "previews must be numbered from 01.png without gaps" };
  if (sorted.length < MIN_PREVIEWS || sorted.length > MAX_PREVIEWS) {
    return { files: [], problem: `previews needs ${MIN_PREVIEWS} to ${MAX_PREVIEWS} images, found ${sorted.length}` };
  }
  return { files: sorted, problem: null };
}

export function paletteCoverFile(id) {
  const name = `${id}.png`;
  if (typeof id !== "string" || id === "default" || !PALETTE_FILE_RE.test(name)) throw new TypeError("invalid palette id");
  return name;
}

export function paletteFilesFromTree(tree, slug, paletteIds = []) {
  if (!Array.isArray(tree) || typeof slug !== "string" || !SLUG_RE.test(slug)) return { files: [], problems: [] };
  const prefix = `${previewFolder(slug)}/${PALETTE_FOLDER}/`;
  const names = [
    ...new Set(
      tree
        .filter((entry) => entry && entry.type === "blob" && typeof entry.path === "string" && entry.path.startsWith(prefix))
        .map((entry) => entry.path.slice(prefix.length))
        .filter((name) => !name.startsWith("."))
    ),
  ].sort();
  const known = new Set(paletteIds);
  const files = [];
  const problems = [];
  for (const name of names) {
    const match = PALETTE_FILE_RE.exec(name);
    if (!match || match[1] === "default") problems.push(`previews/${PALETTE_FOLDER}/${name.slice(0, 40)} is not named <palette id>.png`);
    else if (!known.has(match[1])) problems.push(`previews/${PALETTE_FOLDER}/${name} does not match a palette in theme.json`);
    else files.push({ palette: match[1], file: name });
  }
  return { files, problems };
}

export function checkPreviewPng(bytes, name = "preview") {
  if (!bytes || bytes.byteLength > MAX_PREVIEW_PNG_BYTES) return { ok: false, problem: `${name} is larger than 1 MB` };
  const size = pngSize(bytes);
  if (!size) return { ok: false, problem: `${name} is not a PNG image` };
  if (!saneDimensions(size)) return { ok: false, problem: `${name} has unusable dimensions ${size.width}x${size.height}` };
  return { ok: true, size };
}

export function publicPreviews(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const item of list.slice(0, 20)) {
    if (out.length >= MAX_PREVIEWS) break;
    if (!item || typeof item !== "object" || typeof item.url !== "string") continue;
    if (!item.url.startsWith(RAW_PREFIX) || item.url.length > 500 || /[\s"'<>\\]/.test(item.url)) continue;
    const scene = PREVIEW_SCENES.find((entry) => entry.id === item.scene);
    if (!scene || out.some((entry) => entry.scene === scene.id)) continue;
    out.push({
      scene: scene.id,
      label: scene.label,
      url: item.url,
      width: Number.isInteger(item.width) ? item.width : null,
      height: Number.isInteger(item.height) ? item.height : null,
    });
  }
  return out;
}

export function publicPaletteCovers(list, paletteIds) {
  if (!Array.isArray(list)) return [];
  const known = new Set(Array.isArray(paletteIds) ? paletteIds : []);
  const out = [];
  for (const item of list.slice(0, 20)) {
    if (!item || typeof item !== "object" || typeof item.url !== "string" || typeof item.palette !== "string") continue;
    if (!known.has(item.palette) || out.some((entry) => entry.palette === item.palette)) continue;
    if (!item.url.startsWith(RAW_PREFIX) || item.url.length > 500 || /[\s"'<>\\]/.test(item.url)) continue;
    out.push({
      palette: item.palette,
      url: item.url,
      width: Number.isInteger(item.width) ? item.width : null,
      height: Number.isInteger(item.height) ? item.height : null,
    });
  }
  return out;
}
