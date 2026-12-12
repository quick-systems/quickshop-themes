import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

import { checkManifest, describePng, paletteIdsOf, parseManifest, requiredPreviewFiles } from "./vendor/theme-preview-manifest.mjs";

const run = promisify(execFile);
const REPO = new URL("../../", import.meta.url).pathname;
const THEME = "aurora";

// A copy of the scripts and one rendered theme, so the validator runs exactly
// as in CI but on files the test may change.
async function sandbox() {
  const root = await mkdtemp(join(tmpdir(), "themes-validate-"));
  await cp(join(REPO, ".github/scripts"), join(root, ".github/scripts"), { recursive: true });
  await cp(join(REPO, "themes", THEME), join(root, "themes", THEME), { recursive: true });
  const validate = async () => {
    try {
      const { stdout } = await run(process.execPath, [join(root, ".github/scripts/validate-themes.mjs")]);
      return { ok: true, stdout };
    } catch (error) {
      return { ok: false, stdout: error.stdout };
    }
  };
  return { root, dir: join(root, "themes", THEME), validate };
}

async function addPalette(dir, id) {
  const file = join(dir, "theme.json");
  const theme = JSON.parse(await readFile(file, "utf8"));
  const base = theme.palettes[0];
  theme.palettes.push({ ...base, id, name: `Palette ${id}` });
  await writeFile(file, `${JSON.stringify(theme, null, 2)}\n`);
}

test("the rendered theme passes", async () => {
  const box = await sandbox();
  try {
    const result = await box.validate();
    assert.equal(result.ok, true, result.stdout);
  } finally {
    await rm(box.root, { recursive: true, force: true });
  }
});

test("adding a palette to a theme with a manifest passes, as stale previews the workflow renders again", async () => {
  const box = await sandbox();
  try {
    await addPalette(box.dir, "moss");
    const result = await box.validate();
    assert.equal(result.ok, true, result.stdout);
    assert.match(result.stdout, new RegExp(`${THEME}: previews are stale`));
  } finally {
    await rm(box.root, { recursive: true, force: true });
  }
});

test("a palette cover the renderer did not write is still refused", async () => {
  const box = await sandbox();
  try {
    await addPalette(box.dir, "moss");
    const [first] = paletteIdsOf(JSON.parse(await readFile(join(box.dir, "theme.json"), "utf8")));
    await cp(join(box.dir, "previews/palettes", `${first}.png`), join(box.dir, "previews/palettes/moss.png"));
    const result = await box.validate();
    assert.equal(result.ok, false);
    assert.match(result.stdout, /palettes\/moss\.png is not in the manifest/);
  } finally {
    await rm(box.root, { recursive: true, force: true });
  }
});

test("the manifest check reads a changed palette list as stale and a broken set as before", async () => {
  const dir = join(REPO, "themes", THEME);
  const manifest = parseManifest(await readFile(join(dir, "previews/manifest.json"), "utf8"));
  // The palettes and sources the set was rendered for, so the test does not depend on the theme being ready.
  const paletteIds = manifest.palettes.filter((id) => id !== "default");
  const sourceHash = manifest.sourceHash;
  const files = new Map();
  for (const spec of requiredPreviewFiles([...paletteIds, "moss"])) {
    const bytes = await readFile(join(dir, "previews", spec.file)).catch(() => null);
    files.set(spec.file, bytes ? describePng(new Uint8Array(bytes)) : null);
  }
  const check = (ids, overrides = {}) => checkManifest(manifest, { slug: THEME, sourceHash, paletteIds: ids, files: overrides.files ?? files });
  assert.equal(check(paletteIds).status, "ready");
  assert.equal(check([...paletteIds, "moss"]).status, "stale");
  assert.equal(check(paletteIds.slice(1)).status, "stale");
  const missing = new Map(files);
  missing.set("02.png", null);
  assert.equal(check(paletteIds, { files: missing }).status, "incomplete");
});
