import {
  DATA_ATTRIBUTE_PATTERNS,
  DATA_ATTRIBUTES,
  DEFAULT_PALETTE_ID,
  DOM_CONTRACT,
  FONT_STACKS,
  PROTECTED_CLASSES,
  SECTION_IDS,
  SELECTOR_ELEMENTS,
  STORE_CLASSES,
} from "./theme-contract.mjs";

export { DATA_ATTRIBUTE_PATTERNS, DATA_ATTRIBUTES, DOM_CONTRACT, PROTECTED_CLASSES, SELECTOR_ELEMENTS, STORE_CLASSES };

export const MAX_THEME_CSS = 64 * 1024;
export const CSS_LIMITS = {
  bytes: MAX_THEME_CSS,
  rules: 400,
  declarations: 2000,
  selectorsPerRule: 12,
  selectorLength: 300,
  valueLength: 600,
  mediaQueries: 4,
  errors: 20,
  zIndex: 10,
};

const FORBIDDEN_CSS =
  /<|\\|@import|@namespace|@font-face|url\s*\(|image-set\s*\(|image\s*\(|cross-fade\s*\(|element\s*\(|src\s*\(|expression\s*\(|-moz-binding|behavior\s*:|javascript:/i;
const COLOR = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|rgba|hsl|hsla)\([0-9.,%\s/]{1,40}\))$/i;
const CONFIG_STRINGS = /^[a-z0-9-]{1,32}$/i;

export function safeThemeCss(css) {
  if (typeof css !== "string" || css.length > MAX_THEME_CSS) return null;
  if (/[\u0000-\u0008\u000b\u000e-\u001f]/.test(css) || FORBIDDEN_CSS.test(css)) return null;
  return css;
}

export function safeColor(value) {
  if (typeof value !== "string") return null;
  const color = value.trim();
  return COLOR.test(color) ? color : null;
}

export function safeThemeConfig(config) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return null;
  const safe = {};
  for (const key of ["hero", "cardStyle"]) {
    if (typeof config[key] === "string" && CONFIG_STRINGS.test(config[key])) safe[key] = config[key];
  }
  const columns = Number(config.columns);
  if (Number.isInteger(columns) && columns >= 1 && columns <= 6) safe.columns = columns;
  for (const key of ["glow", "animate"]) {
    if (typeof config[key] === "boolean") safe[key] = config[key];
  }
  return safe;
}

export function legacyColorsCss(colors) {
  if (!colors || typeof colors !== "object") return "";
  const vars = [];
  const set = (name, value) => {
    const color = safeColor(value);
    if (color) vars.push(`${name}:${color}`);
  };
  set("--qs-bg", colors.root?.bg);
  set("--qs-card", colors.product?.bg || colors.root?.section);
  set("--qs-accent", colors.product?.["btn:primary"] || colors.header?.button);
  set("--qs-accent-2", colors.product?.["btn:secondary"]);
  return vars.length ? `.qs-store{${vars.join(";")}}` : "";
}

export function legacyThemeCss(css) {
  if (safeThemeCss(css) === null) return { ok: false, css: "", errors: ["legacy CSS loads remote resources or can break out of <style>"] };
  return checkCustomCss(css, { legacy: true });
}

export function themeOverrideCss(data) {
  if (!data || typeof data !== "object") return "";
  if (typeof data.css === "string") {
    const checked = legacyThemeCss(data.css);
    return checked.ok ? checked.css : "";
  }
  return legacyColorsCss(data.colors);
}

const CLASS_SET = new Set(STORE_CLASSES);
const PROTECTED_SET = new Set(PROTECTED_CLASSES);
const ELEMENT_SET = new Set(SELECTOR_ELEMENTS);
const PSEUDO_CLASSES = new Set([
  "hover", "focus", "focus-visible", "focus-within", "active", "disabled", "empty",
  "first-child", "last-child", "only-child", "first-of-type", "last-of-type",
]);
const PSEUDO_FUNCTIONS = new Set(["nth-child", "nth-of-type", "nth-last-child"]);
const PSEUDO_ELEMENTS = new Set(["before", "after", "placeholder"]);
const NTH = /^(odd|even|[+-]?\d{0,3}n(\s*[+-]\s*\d{1,3})?|[+-]?\d{1,3})$/;

const BOX = ["", "-top", "-right", "-bottom", "-left"];
const COSMETIC_PROPERTIES = new Set([
  "color", "background", "background-color", "background-image", "background-size", "background-position",
  "background-repeat", "background-clip", "background-origin", "background-blend-mode", "-webkit-background-clip",
  "-webkit-text-fill-color",
  ...BOX.flatMap((side) => [`border${side}`, `border${side}-color`, `border${side}-width`, `border${side}-style`]),
  "border-radius", "border-top-left-radius", "border-top-right-radius", "border-bottom-left-radius", "border-bottom-right-radius",
  "outline", "outline-color", "outline-width", "outline-style", "outline-offset",
  "box-shadow", "text-shadow", "font-weight", "font-style", "letter-spacing", "text-transform",
  "text-decoration", "text-decoration-color", "text-underline-offset", "text-align",
  ...BOX.map((side) => `padding${side}`),
  "backdrop-filter", "-webkit-backdrop-filter",
  "transition", "transition-property", "transition-duration", "transition-timing-function", "transition-delay",
]);
const LAYOUT_PROPERTIES = new Set([
  "opacity", "filter", "mix-blend-mode", "isolation",
  "transform", "transform-origin",
  "animation", "animation-name", "animation-duration", "animation-delay", "animation-iteration-count",
  "animation-timing-function", "animation-fill-mode", "animation-direction", "animation-play-state",
  "font-size", "line-height", "white-space", "word-break", "overflow-wrap",
  ...BOX.map((side) => `margin${side}`),
  "gap", "row-gap", "column-gap",
  "width", "height", "min-width", "min-height", "max-width", "max-height", "aspect-ratio",
  "object-fit", "object-position", "image-rendering",
  "display", "flex", "flex-direction", "flex-wrap", "flex-grow", "flex-shrink", "flex-basis",
  "align-items", "align-self", "align-content", "justify-content", "justify-items", "justify-self", "place-items", "order",
  "grid-template-columns", "grid-template-rows", "grid-column", "grid-row", "grid-auto-flow",
  "position", "inset", "top", "right", "bottom", "left", "z-index",
  "overflow", "overflow-x", "overflow-y", "pointer-events", "cursor", "visibility",
  "mask-image", "-webkit-mask-image", "mask-size", "-webkit-mask-size", "mask-repeat", "-webkit-mask-repeat",
  "mask-position", "-webkit-mask-position",
  "content", "accent-color", "caret-color",
]);
const FUNCTIONS = new Set([
  "rgb", "rgba", "hsl", "hsla", "color-mix", "var", "calc", "min", "max", "clamp",
  "linear-gradient", "radial-gradient", "conic-gradient", "repeating-linear-gradient", "repeating-radial-gradient",
  "translate", "translatex", "translatey", "translate3d", "scale", "scalex", "scaley", "rotate", "skew", "skewx", "skewy",
  "blur", "brightness", "contrast", "saturate", "grayscale", "hue-rotate", "invert", "sepia", "drop-shadow",
  "cubic-bezier", "steps", "repeat", "minmax", "fit-content",
]);
const BANNED_WORDS = new Set([
  "url", "image", "image-set", "webkit-image-set", "cross-fade", "webkit-cross-fade", "element", "moz-element",
  "expression", "attr", "javascript", "vbscript", "behavior", "moz-binding", "binding", "src", "paint", "env",
  "import", "fixed", "sticky", "font-face",
]);
const POSITIONS = new Set(["static", "relative", "absolute"]);
const HEADING_ELEMENTS = new Set(["h1", "h2", "h3"]);
const HEADING_PARENTS = new Set(["qs-modal", "qs-drawer"]);
const HEADING_PROPERTIES = new Set(["text-transform", "letter-spacing", "font-weight", "font-style", "text-shadow"]);
const ANCESTOR_CLASSES = new Set(["qs-wrap", "qs-section", "qs-catalog", "qs-catalog-main", ...SECTION_IDS.map((id) => `qs-section-${id}`), "qs-section-product", "qs-section-related"]);
const ANCESTOR_FORBIDDEN = new Set([
  "display", "visibility", "opacity", "transform", "filter", "overflow", "overflow-x", "overflow-y", "max-height",
  "position", "z-index", "mask-image", "-webkit-mask-image", "mix-blend-mode",
]);
const TEXT_HIDING = new Set(["-webkit-text-fill-color", "background-clip", "-webkit-background-clip"]);
const OUTSIDE_LAYER = ":where(:not(.qs-layer *))";
const INSIDE_LAYER = ":where(.qs-layer *)";
const LAYER_PROPERTIES = new Set([
  "color", "background", "background-color", "background-image", "background-size", "background-position",
  "background-repeat", "background-origin", "background-blend-mode",
  ...BOX.flatMap((side) => [`border${side}`, `border${side}-color`, `border${side}-width`, `border${side}-style`]),
  "border-radius", "border-top-left-radius", "border-top-right-radius", "border-bottom-left-radius", "border-bottom-right-radius",
  "outline", "outline-color", "outline-width", "outline-style", "outline-offset",
  "box-shadow", "text-shadow", "font-weight", "font-style", "font-size", "letter-spacing", "text-transform",
  "text-decoration", "text-decoration-color", "text-underline-offset",
  "transition", "transition-property", "transition-duration", "transition-timing-function", "transition-delay",
  "accent-color", "caret-color",
]);
const OUTLINES = new Set(["outline", "outline-width", "outline-offset"]);
const LENGTH = /(-?(?:\d+\.?\d*|\.\d+))([a-z%]*)/gi;
const COLOR_FUNCTION = /(rgba?|hsla?)\([^)]*\)/gi;
const BORDER_WIDTHS = new Set(BOX.flatMap((side) => [`border${side}`, `border${side}-width`]));
const PADDINGS = new Set(BOX.map((side) => `padding${side}`));
const PSEUDO_BOUNDED = new Set([
  "width", "height", "min-width", "min-height", "max-width", "max-height", "inset", "top", "right", "bottom", "left",
  ...BOX.map((side) => `margin${side}`), "transform",
]);

const range = (px, em, extra = {}) => ({ px: [-px, px], em: [-em, em], rem: [-em, em], ...extra });

function lengthLimits(property, strict) {
  if (PADDINGS.has(property)) return range(64, 4, { "%": [0, 10] });
  if (BORDER_WIDTHS.has(property)) return range(16, 1);
  if (property === "outline" || property === "outline-width") return range(8, 0.5);
  if (property === "outline-offset") return { px: [-4, 8], em: [-0.25, 0.5], rem: [-0.25, 0.5] };
  if (property === "letter-spacing") return { px: [-2, 8], em: [-0.1, 0.5], rem: [-0.1, 0.5] };
  if (!strict) return null;
  if (property === "box-shadow") return range(120, 8);
  if (property === "text-shadow") return range(24, 1.5);
  if (property === "text-underline-offset") return range(8, 0.5);
  if (property === "font-size") return { px: [11, 40], em: [0.7, 2.5], rem: [0.7, 2.5], "%": [70, 250] };
  return null;
}

function stripColors(value) {
  return value.replace(COLOR_FUNCTION, " ").replace(/#[0-9a-f]{3,8}\b/gi, " ");
}

function boundedLength(property, value, strict) {
  const limits = lengthLimits(property, strict);
  if (!limits) return null;
  if (/\b(var|calc|min|max|clamp)\s*\(/i.test(value)) return `${property} must use plain lengths here`;
  for (const match of stripColors(value).matchAll(LENGTH)) {
    const n = Number(match[1]);
    const unit = match[2].toLowerCase();
    if (!unit) {
      if (n !== 0 || property === "font-size") return `${property} value ${match[0]} needs a px, em or rem unit here`;
      continue;
    }
    if (!Object.hasOwn(limits, unit)) return `${property} may only use px, em or rem here`;
    const [low, high] = limits[unit];
    if (n < low || n > high) return `${property} value ${match[0]} is out of range here`;
  }
  return null;
}

const PSEUDO_LIMITS = { px: 1200, "%": 200, em: 40, rem: 40, vw: 100, vh: 100, vmin: 100, vmax: 100, deg: Infinity, turn: Infinity, rad: Infinity, grad: Infinity };

function boundedPseudo(property, value) {
  if (!PSEUDO_BOUNDED.has(property)) return null;
  if (/\b(var|calc|min|max|clamp)\s*\(/i.test(value)) return `${property} on a ::before or ::after must use plain lengths`;
  for (const match of value.matchAll(LENGTH)) {
    const n = Math.abs(Number(match[1]));
    const unit = match[2].toLowerCase();
    if (!unit) {
      if (property === "transform" ? n > 4 : n !== 0) return `${property} value ${match[0]} is out of range on a ::before or ::after`;
      continue;
    }
    if (!Object.hasOwn(PSEUDO_LIMITS, unit) || n > PSEUDO_LIMITS[unit]) return `${property} value ${match[0]} is out of range on a ::before or ::after`;
  }
  return null;
}

function hidesText(property, value) {
  const lower = value.toLowerCase();
  if (/\btransparent\b/.test(lower) || /\bvar\s*\(/.test(lower)) return true;
  if (property !== "color") return false;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(lower)) return false;
  if (/^[a-z]{3,20}$/.test(lower)) return false;
  return !/^(rgb|hsl)a?\(\s*[0-9.%]+(\s*,\s*|\s+)[0-9.%]+(\s*,\s*|\s+)[0-9.%]+\s*\)$/.test(lower);
}
const MEDIA_FEATURES = {
  "min-width": "px",
  "max-width": "px",
  "prefers-reduced-motion": ["reduce", "no-preference"],
  "prefers-color-scheme": ["light", "dark"],
  hover: ["hover", "none"],
  pointer: ["fine", "coarse", "none"],
  orientation: ["portrait", "landscape"],
};

function short(text) {
  const flat = String(text).replace(/\s+/g, " ").trim();
  return flat.length > 60 ? `${flat.slice(0, 57)}...` : flat;
}

function createContext() {
  const errors = [];
  const issues = [];
  const ctx = {
    errors,
    issues,
    at: 0,
    rules: 0,
    declarations: 0,
    error(message) {
      if (errors.length >= CSS_LIMITS.errors) return;
      errors.push(message);
      issues.push({ message, offset: ctx.at });
    },
  };
  return ctx;
}

function stripComments(css) {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const start = css.indexOf("/*", i);
    if (start < 0) {
      out += css.slice(i);
      break;
    }
    const end = css.indexOf("*/", start + 2);
    if (end < 0) return { unterminated: start };
    out += `${css.slice(i, start)}${css.slice(start, end + 2).replace(/[^\n]/g, " ")}`;
    i = end + 2;
  }
  return { text: out };
}

export function cssPosition(css, offset) {
  const before = String(css ?? "").slice(0, Math.max(0, offset));
  const lines = before.split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

function issueAt(css, message, offset) {
  return { message, offset, ...cssPosition(css, offset) };
}

function skipSpace(src, pos) {
  while (pos < src.length && /\s/.test(src[pos])) pos++;
  return pos;
}

function scanUntil(src, pos, stops) {
  let depth = 0;
  let i = pos;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'") {
      const end = src.indexOf(ch, i + 1);
      if (end < 0) return { error: "unterminated string" };
      i = end + 1;
      continue;
    }
    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth < 0) return { error: "unbalanced parentheses" };
    } else if (depth === 0 && stops.includes(ch)) break;
    i++;
  }
  return { text: src.slice(pos, i), end: i, stop: i < src.length ? src[i] : null };
}

function readIdent(text, pos) {
  const match = /^-?[a-zA-Z_][a-zA-Z0-9_-]*/.exec(text.slice(pos));
  return match ? match[0] : null;
}

function parseCompound(text, pos, info) {
  const items = [];
  let pseudoElement = false;
  while (pos < text.length && !/[\s>+~]/.test(text[pos])) {
    if (pseudoElement) return { error: "a pseudo-element must be the last part of a selector" };
    const ch = text[pos];
    if (ch === ".") {
      const name = readIdent(text, pos + 1);
      if (!name) return { error: "empty class name" };
      if (!CLASS_SET.has(name)) return { error: `class .${name} is not part of the storefront DOM contract` };
      items.push({ type: "class", name, text: `.${name}` });
      pos += name.length + 1;
    } else if (ch === "[") {
      const close = text.indexOf("]", pos);
      if (close < 0) return { error: "unterminated attribute selector" };
      const inner = text.slice(pos + 1, close).trim();
      const match = /^(data-[a-z-]{1,30})\s*=\s*(?:"([a-zA-Z0-9-]{1,32})"|'([a-zA-Z0-9-]{1,32})'|([a-zA-Z0-9-]{1,32}))$/.exec(inner);
      if (!match) return { error: `attribute selector [${short(inner)}] is not allowed; use [data-x="value"] from the DOM contract` };
      const name = match[1];
      const value = match[2] ?? match[3] ?? match[4];
      const allowed = Object.hasOwn(DATA_ATTRIBUTES, name) ? DATA_ATTRIBUTES[name].map(String) : null;
      const pattern = Object.hasOwn(DATA_ATTRIBUTE_PATTERNS, name) ? DATA_ATTRIBUTE_PATTERNS[name] : null;
      if (!allowed && !pattern) return { error: `attribute ${name} is not part of the storefront DOM contract` };
      if (allowed ? !allowed.includes(value) : !pattern.test(value)) return { error: `value "${value}" is not allowed for ${name}` };
      items.push({ type: "attr", text: `[${name}="${value}"]` });
      pos = close + 1;
    } else if (ch === ":") {
      const double = text[pos + 1] === ":";
      const name = readIdent(text, pos + (double ? 2 : 1));
      if (!name) return { error: "empty pseudo selector" };
      const lower = name.toLowerCase();
      pos += name.length + (double ? 2 : 1);
      if (PSEUDO_ELEMENTS.has(lower) && (double || lower === "before" || lower === "after")) {
        if (text[pos] === "(") return { error: `pseudo-element ::${lower}() is not allowed` };
        items.push({ type: "pseudo-element", text: `::${lower}` });
        pseudoElement = true;
      } else if (double) {
        return { error: `pseudo-element ::${lower} is not allowed` };
      } else if (text[pos] === "(") {
        if (!PSEUDO_FUNCTIONS.has(lower)) return { error: `pseudo-class :${lower}() is not allowed` };
        const close = text.indexOf(")", pos);
        if (close < 0) return { error: "unterminated pseudo-class" };
        const arg = text.slice(pos + 1, close).trim().toLowerCase();
        if (!NTH.test(arg)) return { error: `:${lower}(${short(arg)}) is not allowed` };
        items.push({ type: "pseudo", text: `:${lower}(${arg.replace(/\s+/g, "")})` });
        pos = close + 1;
      } else {
        if (!PSEUDO_CLASSES.has(lower)) return { error: `pseudo-class :${lower} is not allowed` };
        items.push({ type: "pseudo", text: `:${lower}` });
      }
    } else if (/[a-zA-Z]/.test(ch)) {
      if (items.length) return { error: "an element name must start its compound selector" };
      const name = readIdent(text, pos);
      if (!ELEMENT_SET.has(name.toLowerCase())) return { error: `element selector ${name} is not allowed` };
      items.push({ type: "element", text: name.toLowerCase() });
      pos += name.length;
    } else if (ch === "*") {
      return { error: "the universal selector * is not allowed" };
    } else if (ch === "#") {
      return { error: "id selectors are not allowed" };
    } else {
      return { error: `unexpected "${ch}" in selector` };
    }
  }
  if (!items.length) return { error: "empty compound selector" };
  info.endsWithPseudoElement = pseudoElement;
  return { items, pos };
}

const classesOf = (items) => items.filter((item) => item.type === "class").map((item) => item.name);

function compoundText(items, scope) {
  if (!scope) return items.map((item) => item.text).join("");
  const at = items.findIndex((item) => item.type === "pseudo-element");
  const before = at < 0 ? items : items.slice(0, at);
  const after = at < 0 ? [] : items.slice(at);
  return [...before.map((item) => item.text), scope, ...after.map((item) => item.text)].join("");
}

function selectorKind(inner) {
  if (!inner.length) return { kind: "root" };
  const last = inner.length - 1;
  for (let i = 0; i < last; i++) {
    const guardedClasses = classesOf(inner[i]).filter((name) => PROTECTED_SET.has(name));
    if (!guardedClasses.length) continue;
    const tail = inner[last];
    const heading = i === last - 1 && tail.length === 1 && tail[0].type === "element" && HEADING_ELEMENTS.has(tail[0].text)
      && guardedClasses.every((name) => HEADING_PARENTS.has(name));
    if (!heading) return { error: `selectors may not reach inside the protected element .${guardedClasses[0]}` };
    return { kind: "heading" };
  }
  const subject = classesOf(inner[last]);
  if (subject.some((name) => PROTECTED_SET.has(name))) return { kind: "guarded" };
  if (subject.some((name) => ANCESTOR_CLASSES.has(name))) return { kind: "ancestor" };
  return { kind: "generic" };
}

function parseSelector(raw, legacy) {
  const text = raw.trim().replace(/\s+/g, " ");
  if (!text) return { error: "empty selector" };
  if (text.length > CSS_LIMITS.selectorLength) return { error: "selector is too long" };
  const compounds = [];
  const combinators = [];
  const info = {};
  let pos = 0;
  for (;;) {
    const compound = parseCompound(text, pos, info);
    if (compound.error) return { error: compound.error };
    compounds.push(compound.items);
    pos = compound.pos;
    if (pos >= text.length) break;
    if (info.endsWithPseudoElement) return { error: "a pseudo-element must be the last part of a selector" };
    let combinator = " ";
    pos = skipSpace(text, pos);
    if (/[>+~]/.test(text[pos])) {
      combinator = text[pos];
      pos = skipSpace(text, pos + 1);
    }
    if (pos >= text.length) return { error: "selector ends with a combinator" };
    combinators.push(combinator);
  }
  if (compounds.length > 8) return { error: "selector is too deep" };
  const first = compounds[0][0];
  const rooted = first.type === "class" && first.name === "qs-store";
  if (!rooted && !legacy) return { error: `selector "${short(text)}" must start with .qs-store` };
  if (rooted && combinators.length && combinators[0] !== " " && combinators[0] !== ">") {
    return { error: "only a descendant or child combinator may follow .qs-store" };
  }
  const shape = selectorKind(rooted ? compounds.slice(1) : compounds);
  if (shape.error) return { error: shape.error };
  const build = (scope) => {
    const last = compounds.length - 1;
    let out = compoundText(compounds[0], last === 0 ? scope : null);
    for (let i = 1; i < compounds.length; i++) {
      out += combinators[i - 1];
      out += compoundText(compounds[i], i === last ? scope : null);
    }
    return rooted ? out : `.qs-store ${out}`;
  };
  return {
    text: build(null),
    kind: shape.kind,
    pseudoElement: Boolean(info.endsWithPseudoElement),
    scoped: shape.kind === "generic" || shape.kind === "ancestor" ? build(OUTSIDE_LAYER) : null,
    layer: shape.kind === "generic" ? build(INSIDE_LAYER) : null,
  };
}

function parseSelectorList(prelude, ctx, legacy) {
  if (/:(is|where|not|has|matches|-webkit-any|-moz-any|host|global|scope|root)\b/i.test(prelude)) {
    ctx.error(`selector "${short(prelude)}" uses a functional or global pseudo-class that is not allowed`);
    return null;
  }
  const parts = prelude.split(",");
  if (parts.length > CSS_LIMITS.selectorsPerRule) {
    ctx.error(`selector list "${short(prelude)}" has more than ${CSS_LIMITS.selectorsPerRule} selectors`);
    return null;
  }
  const selectors = [];
  for (const part of parts) {
    const selector = parseSelector(part, legacy);
    if (selector.error) {
      ctx.error(`${selector.error} (in "${short(part)}")`);
      return null;
    }
    selectors.push(selector);
  }
  const kinds = new Set(selectors.map((selector) => selector.kind));
  return {
    text: selectors.map((selector) => selector.text).join(","),
    rendered: selectors.map((selector) => selector.scoped ?? selector.text).join(","),
    layer: selectors.filter((selector) => selector.layer).map((selector) => selector.layer).join(","),
    layerPseudoOnly: selectors.filter((selector) => selector.layer).every((selector) => selector.pseudoElement),
    mode: {
      root: kinds.has("root"),
      guarded: kinds.has("guarded"),
      heading: kinds.has("heading"),
      ancestor: kinds.has("ancestor"),
      pseudo: selectors.some((selector) => selector.pseudoElement),
    },
  };
}

function checkValue(property, rawValue) {
  const value = rawValue.trim().replace(/\s+/g, " ");
  if (!value) return { error: `${property} has an empty value` };
  if (value.length > CSS_LIMITS.valueLength) return { error: `${property} value is too long` };
  if (value.includes("!")) return { error: `${property}: !important is not allowed` };
  if (/["']/.test(value)) {
    if (property === "content" && /^(""|'')$/.test(value)) return { value: '""' };
    return { error: `${property}: quoted strings are not allowed (content may only be "")` };
  }
  if (property === "content" && !/^(none|normal)$/i.test(value)) return { error: 'content may only be "" or none' };
  if (!/^[a-zA-Z0-9#%.,()\s/+*-]+$/.test(value)) return { error: `${property}: value "${short(value)}" contains characters that are not allowed` };
  for (const match of value.matchAll(/([a-zA-Z_-][a-zA-Z0-9_-]*)?\s*\(/g)) {
    const name = (match[1] ?? "").toLowerCase();
    if (name && !FUNCTIONS.has(name)) return { error: `${property}: function ${name}() is not allowed` };
  }
  for (const match of value.matchAll(/-?[a-zA-Z_][a-zA-Z0-9_-]*/g)) {
    const word = match[0].toLowerCase().replace(/^-+/, "");
    if (BANNED_WORDS.has(word)) return { error: `${property}: "${word}" is not allowed in a value` };
  }
  for (const match of value.matchAll(/var\(\s*([^,\s)]*)/gi)) {
    if (!/^--qs-[a-z0-9-]{1,40}$/.test(match[1])) return { error: `${property}: var() may only read --qs-* custom properties` };
  }
  const lower = value.toLowerCase();
  if (property === "position" && !POSITIONS.has(lower)) return { error: "position may only be static, relative or absolute" };
  if (property === "z-index") {
    if (lower !== "auto" && !(/^-?\d{1,4}$/.test(lower) && Math.abs(Number(lower)) <= CSS_LIMITS.zIndex)) {
      return { error: `z-index must be auto or between -${CSS_LIMITS.zIndex} and ${CSS_LIMITS.zIndex}` };
    }
  }
  return { value };
}

function ruleError(property, value, mode) {
  const custom = property.startsWith("--");
  if (mode.heading && !HEADING_PROPERTIES.has(property)) return `property ${property} may not be set on a heading inside a protected storefront element`;
  if ((mode.guarded || mode.heading) && custom) return `custom property ${property} may not be set on a protected storefront element`;
  if (mode.root && !custom && (!COSMETIC_PROPERTIES.has(property) || property === "backdrop-filter" || property === "-webkit-backdrop-filter")) {
    return `property ${property} may not be set on a protected storefront element`;
  }
  if (mode.guarded && !COSMETIC_PROPERTIES.has(property)) return `property ${property} may not be set on a protected storefront element`;
  if ((mode.root || mode.guarded || mode.heading) && TEXT_HIDING.has(property)) return `property ${property} may not be set on a protected storefront element`;
  if ((mode.guarded || mode.heading) && hidesText(property, value)) return `${property}: transparent colours and var() are not allowed on a protected storefront element`;
  if (mode.ancestor && ANCESTOR_FORBIDDEN.has(property)) return `property ${property} may not be set on a storefront section or wrapper`;
  if (custom) return null;
  const strict = mode.guarded || mode.heading;
  const bounded = strict || mode.root || OUTLINES.has(property) ? boundedLength(property, value, strict) : null;
  if (bounded) return bounded;
  if (mode.pseudo) return boundedPseudo(property, value);
  return null;
}

function layerDeclaration(property, value, pseudoOnly) {
  if (property === "display") return pseudoOnly && value.toLowerCase() === "none";
  if (!LAYER_PROPERTIES.has(property)) return false;
  if ((property === "color" || property === "font-size") && hidesText(property, value)) return false;
  return boundedLength(property, value, true) === null;
}

function checkDeclarations(body, ctx, mode, offset = 0) {
  const out = [];
  const parts = [];
  let pos = 0;
  while (pos < body.length) {
    const piece = scanUntil(body, pos, [";"]);
    if (piece.error) {
      ctx.at = offset + pos;
      ctx.error(piece.error);
      return null;
    }
    parts.push({ text: piece.text, start: pos });
    pos = piece.end + 1;
  }
  for (const { text: part, start } of parts) {
    if (!part.trim()) continue;
    ctx.at = offset + start + (part.length - part.trimStart().length);
    ctx.declarations++;
    if (ctx.declarations > CSS_LIMITS.declarations) {
      ctx.error(`more than ${CSS_LIMITS.declarations} declarations`);
      return null;
    }
    const colon = part.indexOf(":");
    if (colon < 0) {
      ctx.error(`"${short(part)}" is not a declaration`);
      continue;
    }
    const property = part.slice(0, colon).trim().toLowerCase();
    if (property.startsWith("--")) {
      if (!/^--qs-[a-z0-9-]{1,40}$/.test(property)) {
        ctx.error(`custom property ${short(property)} must be named --qs-*`);
        continue;
      }
    } else if (!COSMETIC_PROPERTIES.has(property) && !LAYOUT_PROPERTIES.has(property)) {
      ctx.error(`property ${short(property)} is not allowed`);
      continue;
    }
    const checked = checkValue(property, part.slice(colon + 1));
    if (checked.error) {
      ctx.error(checked.error);
      continue;
    }
    const refused = ruleError(property, checked.value, mode);
    if (refused) {
      ctx.error(refused);
      continue;
    }
    out.push({ property, value: checked.value });
  }
  return out;
}

function checkMedia(prelude, ctx) {
  const text = prelude.trim().toLowerCase().replace(/\s+/g, " ");
  const queries = text.split(",").map((query) => query.trim());
  if (!text || queries.length > CSS_LIMITS.mediaQueries) {
    ctx.error(`@media "${short(prelude)}" is not allowed`);
    return null;
  }
  const out = [];
  for (const query of queries) {
    const kept = [];
    for (const [index, raw] of query.split(/ and /).entries()) {
      const part = raw.trim();
      if (index === 0 && /^(only )?(screen|all)$/.test(part)) {
        kept.push(part);
        continue;
      }
      const match = /^\(\s*([a-z-]+)\s*:\s*([a-z0-9-]+)\s*\)$/.exec(part);
      const rule = match && Object.hasOwn(MEDIA_FEATURES, match[1]) ? MEDIA_FEATURES[match[1]] : null;
      if (!rule) {
        ctx.error(`@media condition "${short(part)}" is not allowed`);
        return null;
      }
      const [, feature, value] = match;
      if (rule === "px") {
        const size = /^(\d{1,4})px$/.exec(value);
        if (!size || Number(size[1]) > 4000) {
          ctx.error(`@media ${feature} must be a pixel value up to 4000px`);
          return null;
        }
      } else if (!rule.includes(value)) {
        ctx.error(`@media ${feature} value ${value} is not allowed`);
        return null;
      }
      kept.push(`(${feature}:${value})`);
    }
    if (!kept.length) {
      ctx.error("empty @media query");
      return null;
    }
    out.push(kept.join(" and "));
  }
  return out.join(",");
}

function parseBlock(src, start, inMedia, ctx, legacy) {
  const out = [];
  let pos = start;
  for (;;) {
    pos = skipSpace(src, pos);
    ctx.at = pos;
    if (pos >= src.length) {
      if (inMedia) ctx.error("@media block is missing its closing }");
      return { out, pos, halt: inMedia };
    }
    if (src[pos] === "}") {
      if (!inMedia) {
        ctx.error("unexpected }");
        return { out, pos, halt: true };
      }
      return { out, pos: pos + 1 };
    }
    const head = scanUntil(src, pos, ["{", ";", "}"]);
    if (head.error) {
      ctx.error(head.error);
      return { out, pos, halt: true };
    }
    const prelude = head.text.trim();
    const at = /^@(-?[a-zA-Z-]+)/.exec(prelude);
    if (head.stop !== "{") {
      ctx.error(at ? `at-rule @${at[1].toLowerCase()} is not allowed` : `unexpected "${short(prelude || head.stop || "end of input")}" outside a rule`);
      return { out, pos, halt: true };
    }
    if (prelude.startsWith("@")) {
      const name = at ? at[1].toLowerCase() : "";
      if (name !== "media") {
        ctx.error(`at-rule @${name} is not allowed`);
        return { out, pos, halt: true };
      }
      if (inMedia) {
        ctx.error("nested at-rules are not allowed");
        return { out, pos, halt: true };
      }
      const query = checkMedia(prelude.slice(at[0].length), ctx);
      const inner = parseBlock(src, head.end + 1, true, ctx, legacy);
      if (inner.halt || query === null) return { out, pos: inner.pos, halt: true };
      if (inner.out.length) {
        out.push({
          css: `@media ${query}{${inner.out.map((rule) => rule.css).join("")}}`,
          rendered: `@media ${query}{${inner.out.map((rule) => rule.rendered).join("")}}`,
        });
      }
      pos = inner.pos;
      continue;
    }
    const body = scanUntil(src, head.end + 1, ["{", "}"]);
    if (body.error) {
      ctx.error(body.error);
      return { out, pos, halt: true };
    }
    if (body.stop !== "}") {
      ctx.error(body.stop === "{" ? `nested blocks are not allowed (in "${short(prelude)}")` : `rule "${short(prelude)}" is missing its closing }`);
      return { out, pos, halt: true };
    }
    ctx.rules++;
    if (ctx.rules > CSS_LIMITS.rules) {
      ctx.error(`more than ${CSS_LIMITS.rules} rules`);
      return { out, pos, halt: true };
    }
    const selectors = parseSelectorList(prelude, ctx, legacy);
    const declarations = selectors ? checkDeclarations(body.text, ctx, selectors.mode, head.end + 1) : null;
    if (selectors && declarations?.length) {
      const text = (list) => list.map(({ property, value }) => `${property}:${value}`).join(";");
      const layer = selectors.layer ? declarations.filter(({ property, value }) => layerDeclaration(property, value, selectors.layerPseudoOnly)) : [];
      out.push({
        css: `${selectors.text}{${text(declarations)}}`,
        rendered: `${selectors.rendered}{${text(declarations)}}${layer.length ? `${selectors.layer}{${text(layer)}}` : ""}`,
      });
    }
    pos = body.end + 1;
  }
}

function rejectAt(css, message, offset) {
  return { ok: false, css: "", rendered: "", errors: [message], issues: [issueAt(css, message, offset)] };
}

export function checkCustomCss(css, { legacy = false } = {}) {
  if (css === undefined || css === null || css === "") return { ok: true, css: "", rendered: "", errors: [], issues: [] };
  if (typeof css !== "string") return rejectAt("", "custom CSS must be a string", 0);
  if (css.length > MAX_THEME_CSS) return rejectAt(css, "custom CSS is larger than 64 KB", MAX_THEME_CSS);
  const nonAscii = css.search(/[^\t\n\r\x20-\x7e]/);
  if (nonAscii >= 0) return rejectAt(css, "custom CSS may only contain printable ASCII characters", nonAscii);
  if (css.includes("\\")) return rejectAt(css, "custom CSS may not contain backslash escapes", css.indexOf("\\"));
  if (css.includes("<")) return rejectAt(css, 'custom CSS may not contain "<"', css.indexOf("<"));
  const stripped = stripComments(css);
  if (stripped.unterminated !== undefined) return rejectAt(css, "custom CSS has an unterminated comment", stripped.unterminated);
  const src = stripped.text;
  if (src.includes("*/")) return rejectAt(css, "custom CSS has a stray */", src.indexOf("*/"));
  const ctx = createContext();
  const { out } = parseBlock(src, 0, false, ctx, legacy);
  if (ctx.errors.length) {
    return { ok: false, css: "", rendered: "", errors: ctx.errors, issues: ctx.issues.map((issue) => issueAt(css, issue.message, issue.offset)) };
  }
  return { ok: true, css: out.map((rule) => rule.css).join("\n"), rendered: out.map((rule) => rule.rendered).join("\n"), errors: [], issues: [] };
}

const COLOR_VARS = [
  ["bg", "--qs-bg"], ["fg", "--qs-fg"], ["muted", "--qs-muted"], ["card", "--qs-card"], ["border", "--qs-border"],
  ["accent", "--qs-accent"], ["accent2", "--qs-accent-2"], ["accentFg", "--qs-accent-fg"],
  ["success", "--qs-success"], ["warning", "--qs-warning"], ["danger", "--qs-danger"],
  ["elevated", "--qs-elevated"], ["focus", "--qs-focus"],
];
const DERIVED_COLORS = { elevated: "var(--qs-card)", focus: "var(--qs-accent-2)" };
const SCHEMES = new Set(["dark", "light"]);
const SHADOWS = {
  none: "none",
  sm: "0 1px 3px rgba(0,0,0,.25)",
  md: "0 8px 24px rgba(0,0,0,.3)",
  lg: "0 18px 48px rgba(0,0,0,.4)",
  glow: "none",
};

const px = (value, min, max) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? `${Math.round(n)}px` : null;
};

function activePaletteId(theme) {
  const id = theme?.activePalette?.id;
  return typeof id === "string" && id !== DEFAULT_PALETTE_ID && DATA_ATTRIBUTE_PATTERNS["data-palette"].test(id) ? id : null;
}

export function colorScheme(theme) {
  const scheme = theme?.activePalette ? theme.activePalette.scheme : theme?.tokens?.palette?.scheme;
  return SCHEMES.has(scheme) ? scheme : null;
}

function fontStack(family) {
  return typeof family === "string" && Object.hasOwn(FONT_STACKS, family) ? FONT_STACKS[family] : null;
}

export function tokensCss(theme) {
  const tokens = theme?.tokens ?? {};
  const vars = [];
  const push = (name, value) => {
    if (value !== null && value !== undefined) vars.push(`${name}:${value}`);
  };
  for (const [key, name] of COLOR_VARS) push(name, safeColor(tokens.colors?.[key]));
  push("--qs-header-bg", activePaletteId(theme) ? null : safeColor(tokens.colors?.elevated));
  push("--qs-radius", px(tokens.radius?.card, 0, 40));
  push("--qs-btn-radius", px(tokens.radius?.button, 0, 40));
  push("--qs-input-radius", px(tokens.radius?.input, 0, 40));
  push("--qs-font", fontStack(tokens.typography?.family));
  push("--qs-heading-font", fontStack(tokens.typography?.headingFamily));
  push("--qs-font-size", px(tokens.typography?.baseSize, 12, 20));
  const weight = Number(tokens.typography?.headingWeight);
  push("--qs-heading-weight", [400, 500, 600, 700, 800, 900].includes(weight) ? String(weight) : null);
  const tracking = Number(tokens.typography?.letterSpacing);
  push("--qs-heading-tracking", Number.isFinite(tracking) && tracking >= -0.05 && tracking <= 0.1 ? `${Math.round(tracking * 1000) / 1000}em` : null);
  push("--qs-card-shadow", Object.hasOwn(SHADOWS, tokens.shadow?.card ?? "") ? SHADOWS[tokens.shadow.card] : null);
  push("--qs-btn-shadow", Object.hasOwn(SHADOWS, tokens.shadow?.button ?? "") ? SHADOWS[tokens.shadow.button] : null);
  push("--qs-grid-gap", px(theme?.layout?.products?.gap, 8, 32));
  push("color-scheme", colorScheme(theme));
  return vars.length ? `.qs-store{${vars.join(";")}}` : "";
}

export function paletteCss(theme) {
  const id = activePaletteId(theme);
  if (!id) return "";
  const colors = theme?.tokens?.colors ?? {};
  const vars = [];
  for (const [key, name] of COLOR_VARS) {
    const value = safeColor(colors[key]) ?? DERIVED_COLORS[key] ?? null;
    if (value) vars.push(`${name}:${value}`);
  }
  const header = theme.activePalette.raised ? safeColor(colors.elevated) : safeColor(colors.bg);
  if (header) vars.push(`--qs-header-bg:${header}`);
  const scheme = colorScheme(theme);
  if (scheme) vars.push(`color-scheme:${scheme}`);
  return vars.length ? `.qs-store[data-palette="${id}"]{${vars.join(";")}}` : "";
}

const HEADER_RULES = {
  classic: (p) =>
    `${p} .qs-header{text-align:left}${p} .qs-brand{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:20px;align-items:center}${p} .qs-brand>*{grid-column:2}${p} .qs-logo{grid-column:1;grid-row:1 / span 4;width:72px;height:72px;border-radius:20px}${p} .qs-title{margin:0}${p} .qs-net{justify-content:flex-start}`,
  centered: (p) =>
    `${p} .qs-header{text-align:center}${p} .qs-brand{display:block}${p} .qs-logo{width:96px;height:96px;border-radius:26px}${p} .qs-title{margin:24px 0 0}${p} .qs-net{justify-content:center}`,
  minimal: (p) =>
    `${p} .qs-header{padding:32px 0 16px}${p} .qs-logo{width:56px;height:56px;border-radius:16px;box-shadow:none}${p} .qs-title{font-size:clamp(24px,4vw,32px);margin-top:12px}`,
  bar: (p) =>
    `${p} .qs-header{text-align:left;padding:12px 0;margin-bottom:8px}${p} .qs-brand{display:flex;flex-wrap:wrap;align-items:center;column-gap:14px;row-gap:6px}${p} .qs-logo{width:40px;height:40px;border-radius:12px;box-shadow:none}${p} .qs-title{margin:0;font-size:clamp(19px,2.4vw,24px);line-height:1.2}${p} .qs-sub{margin:0;font-size:13px}${p} .qs-net{margin:0 0 0 auto;justify-content:flex-end}${p} .qs-players,${p} .qs-ip{padding-top:5px;padding-bottom:5px}`,
};

export function responsiveCss(theme) {
  const breakpoint = Number(theme?.responsive?.breakpoint);
  if (![480, 640, 768, 900].includes(breakpoint)) return "";
  const mobile = theme?.responsive?.mobile ?? {};
  const rules = [];
  if (mobile.columns === 1) rules.push('.qs-store[data-m-cols="1"] .qs-grid{grid-template-columns:minmax(0,1fr)}');
  if (mobile.columns === 2) rules.push('.qs-store[data-m-cols="2"] .qs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}');
  if (Object.hasOwn(HEADER_RULES, mobile.headerStyle ?? "")) rules.push(HEADER_RULES[mobile.headerStyle](`.qs-store[data-m-header="${mobile.headerStyle}"]`));
  rules.push('.qs-store[data-hero="split"] .qs-header{grid-template-columns:minmax(0,1fr)}.qs-store[data-hero="split"] .qs-hero-art{display:none}');
  return `@media (max-width:${breakpoint}px){${rules.join("")}}`;
}

export function themeCss(theme) {
  const custom = checkCustomCss(theme?.customCss ?? "");
  return [tokensCss(theme), responsiveCss(theme), custom.ok ? custom.rendered : "", paletteCss(theme)].filter(Boolean).join("\n");
}

export function storeRootProps(theme) {
  const t = theme ?? {};
  const layout = t.layout ?? {};
  const components = t.components ?? {};
  const mobile = t.responsive?.mobile ?? {};
  const classes = ["qs-store"];
  if (t.tokens?.shadow?.button === "glow") classes.push("qs-glow");
  if (t.tokens?.motion?.entrance !== false) classes.push("qs-anim");
  const attrs = {
    "data-header": layout.header?.style,
    "data-sticky": layout.header?.sticky ? "true" : undefined,
    "data-hero": layout.hero?.style,
    "data-products": layout.products?.layout,
    "data-cols": layout.products?.columns === undefined ? undefined : String(layout.products.columns),
    "data-cards": layout.products?.cardStyle,
    "data-nav": layout.navigation?.style,
    "data-footer": layout.footer?.style,
    "data-banners": layout.banners?.style,
    "data-button": components.button?.variant,
    "data-button-shape": components.button?.shape,
    "data-input": components.input?.style,
    "data-card-variant": components.productCard?.variant,
    "data-price-badge": components.productCard?.showPriceBadge ? "true" : undefined,
    "data-badge": components.badge?.style,
    "data-notice": components.notice?.variant,
    "data-spacing": t.tokens?.spacing?.scale,
    "data-card-shadow": t.tokens?.shadow?.card,
    "data-btn-shadow": t.tokens?.shadow?.button,
    "data-motion": t.tokens?.motion?.level,
    "data-m-cols": mobile.columns === 1 || mobile.columns === 2 ? String(mobile.columns) : undefined,
    "data-m-header": Object.hasOwn(HEADER_RULES, mobile.headerStyle ?? "") ? mobile.headerStyle : undefined,
    "data-scheme": colorScheme(t) ?? undefined,
  };
  const attributes = {};
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue;
    if (DATA_ATTRIBUTES[name]?.map(String).includes(String(value))) attributes[name] = String(value);
  }
  const palette = t.activePalette?.id;
  if (typeof palette === "string" && DATA_ATTRIBUTE_PATTERNS["data-palette"].test(palette)) attributes["data-palette"] = palette;
  return { className: classes.join(" "), attributes };
}

export const VARIANT_CSS = [
  '.qs-store[data-spacing="compact"] .qs-header{padding:48px 0 18px}.qs-store[data-spacing="compact"] .qs-card-body{padding:12px}.qs-store[data-spacing="compact"] .qs-top{margin:4px 0 28px}',
  '.qs-store[data-spacing="relaxed"] .qs-header{padding:96px 0 36px}.qs-store[data-spacing="relaxed"] .qs-card-body{padding:20px}.qs-store[data-spacing="relaxed"] .qs-top{margin:16px 0 56px}',
  HEADER_RULES.classic('.qs-store[data-header="classic"]'),
  HEADER_RULES.minimal('.qs-store[data-header="minimal"]'),
  '.qs-store[data-sticky="true"] .qs-header{position:sticky;top:0;z-index:20;padding-top:14px;padding-bottom:14px;background:color-mix(in srgb,var(--qs-header-bg,var(--qs-bg)) 86%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
  '.qs-store[data-sticky="true"] .qs-logo{width:44px;height:44px;border-radius:12px}.qs-store[data-sticky="true"] .qs-title{font-size:clamp(22px,3vw,28px);margin-top:8px}',
  '.qs-store[data-hero="banner"] .qs-header{margin-top:24px;padding:48px 24px;border-radius:var(--qs-radius);background:linear-gradient(135deg,var(--qs-accent),var(--qs-accent-2));color:var(--qs-accent-fg)}',
  '.qs-store[data-hero="banner"] .qs-sub{color:color-mix(in srgb,var(--qs-accent-fg) 82%,transparent)}.qs-store[data-hero="banner"] .qs-title{color:var(--qs-accent-fg)}',
  '.qs-store[data-hero="split"] .qs-header{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px;align-items:center;text-align:left}.qs-store[data-hero="split"] .qs-net{justify-content:flex-start}',
  '.qs-hero-art{display:none}.qs-store[data-hero="split"] .qs-hero-art{display:block;aspect-ratio:4/3;border-radius:var(--qs-radius);border:1px solid var(--qs-border);background:radial-gradient(60% 70% at 30% 30%,color-mix(in srgb,var(--qs-accent-2) 55%,transparent),transparent 70%),linear-gradient(160deg,color-mix(in srgb,var(--qs-accent) 45%,var(--qs-card)),var(--qs-card))}',
  '.qs-store[data-cards="outline"] .qs-card{background:transparent}.qs-store[data-cards="outline"] .qs-card:hover{border-color:var(--qs-accent-2)}',
  '.qs-store[data-cards="flat"] .qs-card{border-color:transparent;box-shadow:var(--qs-card-shadow,none)}.qs-store[data-cards="flat"] .qs-card:hover{transform:none}',
  '.qs-store[data-nav="tabs"] .qs-tabs{border-bottom:1px solid var(--qs-border);gap:4px;padding-top:16px}.qs-store[data-nav="tabs"] .qs-tab{border:none;border-bottom:2px solid transparent;border-radius:0;background:transparent}.qs-store[data-nav="tabs"] .qs-tab.active{background:transparent;color:var(--qs-fg);border-bottom-color:var(--qs-accent-2)}',
  '.qs-store[data-nav="pills"] .qs-tabs{padding-top:16px}',
  '.qs-store[data-nav="sidebar"] .qs-catalog{display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:start;padding-top:20px}.qs-store[data-nav="sidebar"] .qs-tabs{flex-direction:column;overflow:visible}.qs-store[data-nav="sidebar"] .qs-tab{justify-content:flex-start;border-radius:12px}.qs-store[data-nav="sidebar"] .qs-grid{padding-top:0}',
  '@media (max-width:768px){.qs-store[data-nav="sidebar"] .qs-catalog{grid-template-columns:minmax(0,1fr);gap:8px;padding-top:8px}.qs-store[data-nav="sidebar"] .qs-tabs{flex-direction:row;overflow-x:auto}}',
  '.qs-footer-brand{display:none}',
  '.qs-store[data-footer="columns"] .qs-footer{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;text-align:left}.qs-store[data-footer="columns"] .qs-footer-brand{display:inline;color:var(--qs-fg);font-weight:800}',
  '.qs-store[data-footer="minimal"] .qs-footer{border-top:none;padding:16px 0;font-size:12px}',
  '.qs-store[data-banners="full"] .qs-banner{border-radius:0;border-left:none;border-right:none;margin-left:-24px;margin-right:-24px}',
  '.qs-store[data-button="outline"] .qs-btn{background:transparent;color:var(--qs-accent-2);border:1px solid var(--qs-accent-2)}.qs-store[data-button="outline"] .qs-btn:hover{background:var(--qs-accent);color:var(--qs-accent-fg);filter:none}',
  '.qs-store[data-button="ghost"] .qs-btn{background:color-mix(in srgb,var(--qs-accent) 16%,transparent);color:var(--qs-fg)}.qs-store[data-button="ghost"] .qs-btn:hover{background:color-mix(in srgb,var(--qs-accent) 28%,transparent);filter:none}',
  '.qs-store[data-button-shape="pill"] .qs-btn,.qs-store[data-button-shape="pill"] .qs-btn-ghost{border-radius:999px}.qs-store[data-button-shape="square"] .qs-btn,.qs-store[data-button-shape="square"] .qs-btn-ghost{border-radius:4px}',
  '.qs-store[data-input="outline"] .qs-input{background:transparent}.qs-store[data-input="underline"] .qs-input{background:transparent;border:none;border-bottom:1px solid var(--qs-border);border-radius:0;padding-left:0;padding-right:0}.qs-store[data-input="underline"] .qs-input:focus{border-bottom-color:var(--qs-accent-2)}',
  '.qs-store[data-card-variant="compact"] .qs-card-media{aspect-ratio:16/7}.qs-store[data-card-variant="compact"] .qs-card-body{padding:12px}.qs-store[data-card-variant="compact"] .qs-card-name{font-size:14px}.qs-store[data-card-variant="compact"] .qs-card-price{font-size:16px}',
  '.qs-store[data-card-variant="minimal"] .qs-card-media{display:none}',
  '.qs-price-badge{position:absolute;top:10px;right:10px;z-index:1;padding:4px 10px;border-radius:999px;background:var(--qs-accent);color:var(--qs-accent-fg);font-weight:900;font-size:13px}',
  // The related products on a product page have no price badge, so they keep their price line.
  '.qs-store[data-price-badge="true"]:not([data-card-variant="minimal"]) .qs-card-price:where(:not(.qs-related *)){display:none}',
  '.qs-store[data-badge="soft"] .qs-ip-tag,.qs-store[data-badge="soft"] .qs-price-badge{background:color-mix(in srgb,var(--qs-accent) 24%,var(--qs-card));color:var(--qs-fg)}',
  '.qs-store[data-badge="outline"] .qs-ip-tag,.qs-store[data-badge="outline"] .qs-price-badge{background:var(--qs-card);border:1px solid var(--qs-accent-2);color:var(--qs-accent-2)}',
  '.qs-store[data-notice="solid"] .qs-banner{background:var(--qs-accent);color:var(--qs-accent-fg);border-color:transparent}.qs-store[data-notice="outline"] .qs-banner{background:transparent}',
  '.qs-store[data-hero="poster"] .qs-header{padding-top:clamp(56px,9vw,120px);padding-bottom:36px}.qs-store[data-hero="poster"] .qs-title{font-size:clamp(44px,8.5vw,108px);line-height:.94;letter-spacing:var(--qs-heading-tracking,-.04em);overflow-wrap:anywhere}',
  '.qs-store[data-hero="poster"] .qs-title::after{content:"";display:block;width:88px;height:6px;margin:22px 0 0;border-radius:3px;background:var(--qs-accent)}.qs-store[data-hero="poster"][data-header="centered"] .qs-title::after{margin-left:auto;margin-right:auto}.qs-store[data-hero="poster"] .qs-sub{font-size:clamp(16px,1.8vw,20px);margin-top:18px}',
  '.qs-store[data-hero="none"] .qs-header{padding-top:28px;padding-bottom:4px}.qs-store[data-hero="none"] .qs-logo{width:56px;height:56px;border-radius:16px;box-shadow:none}.qs-store[data-hero="none"] .qs-title{font-size:clamp(24px,3.6vw,34px);margin-top:12px}',
  // Without a hero the centered header stays a stacked, centered brand block, so it still reads differently from minimal.
  '.qs-store[data-hero="none"][data-header="centered"] .qs-header{padding-top:40px;padding-bottom:12px}.qs-store[data-hero="none"][data-header="centered"] .qs-logo{width:72px;height:72px;border-radius:20px}.qs-store[data-hero="none"][data-header="centered"] .qs-title{font-size:clamp(28px,4.4vw,42px);margin-top:18px}',
  HEADER_RULES.bar('.qs-store[data-header="bar"]'),
  '.qs-store[data-header="bar"] .qs-header{display:block;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);padding-left:calc(50vw - 50%);padding-right:calc(50vw - 50%);border-radius:0;background:color-mix(in srgb,var(--qs-elevated,var(--qs-card)) 92%,transparent);border-bottom:1px solid var(--qs-border)}.qs-store[data-header="bar"] .qs-hero-art{display:none}.qs-store[data-header="bar"] .qs-header::before{display:none}',
  '.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)){grid-template-columns:minmax(0,1fr)}.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card{flex-direction:row;align-items:stretch}.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card-media{flex:0 0 clamp(96px,24%,220px);width:auto;aspect-ratio:auto;min-height:108px}',
  '.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card-body{display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:center;align-items:center;column-gap:20px;row-gap:4px}.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card-name,.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card-price{grid-column:1}.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-buy{grid-column:2;grid-row:1 / span 2;margin:0;padding:0;min-width:168px}',
  '@media (max-width:560px){.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card-body{grid-template-columns:minmax(0,1fr)}.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-buy{grid-column:1;grid-row:auto;padding-top:10px;min-width:0}.qs-store[data-products="list"] :where(.qs-grid:not(.qs-related)) .qs-card-media{flex-basis:92px}}',
  '.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child{grid-column:1 / -1}',
  '@media (min-width:720px){.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child{flex-direction:row;min-height:280px}.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child .qs-card-media{flex:0 0 58%;aspect-ratio:auto}.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child .qs-card-body{padding:32px;justify-content:center;gap:10px}.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child .qs-card-name{font-family:var(--qs-heading-font,var(--qs-font,inherit));font-size:clamp(22px,2.6vw,32px);font-weight:var(--qs-heading-weight,900);letter-spacing:var(--qs-heading-tracking,-.02em)}.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child .qs-card-price{font-size:24px}.qs-store[data-products="feature"] :where(.qs-grid:not(.qs-related))>.qs-card:first-child .qs-buy{flex:0 0 auto;margin-top:12px;max-width:320px}}',
].join("\n");
