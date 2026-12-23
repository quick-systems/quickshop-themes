export const SECTION_IDS = ["motd", "categories", "products", "topBuyers", "network", "info", "goal", "recent"];

export const MOTD_TONES = ["info", "success", "warning", "danger"];

export const ENUMS = {
  headerStyle: ["classic", "centered", "minimal", "bar"],
  heroStyle: ["gradient", "minimal", "banner", "split", "poster", "none"],
  productsLayout: ["grid", "list", "feature"],
  colorScheme: ["dark", "light"],
  motionLevel: ["none", "subtle", "lively"],
  cardStyle: ["solid", "glass", "outline", "flat"],
  navigation: ["cards", "tabs", "pills", "sidebar"],
  footerStyle: ["simple", "columns", "minimal"],
  bannerStyle: ["inline", "full"],
  buttonVariant: ["solid", "outline", "ghost"],
  buttonShape: ["rounded", "pill", "square"],
  inputStyle: ["filled", "outline", "underline"],
  productCardVariant: ["classic", "compact", "minimal"],
  badgeStyle: ["soft", "solid", "outline"],
  noticeVariant: ["soft", "solid", "outline"],
  shadow: ["none", "sm", "md", "lg"],
  buttonShadow: ["none", "sm", "md", "lg", "glow"],
  spacing: ["compact", "normal", "relaxed"],
  mobileColumns: [1, 2],
  breakpoints: [480, 640, 768, 900],
};

export const FONT_STACKS = {
  system: 'ui-sans-serif,system-ui,-apple-system,sans-serif',
  humanist: '"Segoe UI",Candara,"Trebuchet MS",ui-sans-serif,system-ui,sans-serif',
  geometric: 'Avenir,"Avenir Next","Century Gothic",ui-sans-serif,system-ui,sans-serif',
  rounded: 'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",ui-sans-serif,system-ui,sans-serif',
  serif: 'ui-serif,Georgia,Cambria,"Times New Roman",serif',
  mono: 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
  geist: 'var(--font-geist-sans),ui-sans-serif,system-ui,sans-serif',
  editorial: '"QS Fraunces",ui-serif,Georgia,Cambria,serif',
  grotesk: '"QS Space Grotesk",ui-sans-serif,system-ui,sans-serif',
  condensed: '"QS Oswald","Arial Narrow",ui-sans-serif,system-ui,sans-serif',
  slab: '"QS Roboto Slab",Rockwell,ui-serif,Georgia,serif',
  technical: '"QS JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
  pixel: '"QS Pixelify Sans",ui-monospace,SFMono-Regular,Menlo,monospace',
};

export const PALETTE_ID = /^[a-z0-9][a-z0-9-]{0,23}$/;
export const DEFAULT_PALETTE_ID = "default";
export const MAX_PALETTES = 6;

export const STORE_CLASSES = [
  "qs-store", "qs-wrap", "qs-glow", "qs-anim",
  "qs-header", "qs-logo", "qs-brand", "qs-title", "qs-sub", "qs-hero-art",
  "qs-net", "qs-players", "qs-live-dot", "qs-ip", "qs-ip-addr", "qs-ip-tag",
  "qs-section", "qs-section-motd", "qs-section-categories", "qs-section-products", "qs-section-topBuyers", "qs-section-network", "qs-section-info",
  "qs-section-goal", "qs-section-recent",
  "qs-announce", "qs-announce-text", "qs-announce-link", "qs-announce-close", "qs-discord",
  "qs-goal", "qs-goal-head", "qs-goal-value", "qs-goal-bar", "qs-goal-fill", "qs-recent", "qs-recent-list", "qs-recent-item", "qs-recent-ago",
  "qs-motd", "qs-motd-highlight", "qs-motd-title", "qs-motd-body", "qs-motd-notice", "qs-motd-links", "qs-motd-link",
  "qs-redeem", "qs-catalog", "qs-catalog-main", "qs-sidebar",
  "qs-tabs", "qs-tab", "active",
  "qs-modes", "qs-mode-card", "qs-mode-icon", "qs-mode-name", "qs-mode-count", "qs-modebar", "qs-back", "qs-modebar-name",
  "qs-grid", "qs-card", "qs-card-media", "qs-ph", "qs-card-body", "qs-card-name", "qs-card-price", "qs-card-was", "qs-card-desc", "qs-price-badge", "qs-buy",
  "qs-btn", "qs-btn-ghost", "qs-add", "qs-qty", "qs-empty",
  "qs-toolbar", "qs-search", "qs-sort", "qs-sort-label", "qs-sort-select", "qs-featured", "qs-featured-title",
  "qs-badges", "qs-badge", "qs-badge-sale", "qs-badge-sold-out", "qs-badge-new", "qs-badge-popular", "qs-badge-limited", "qs-badge-best-value",
  "qs-countdown", "qs-stock", "qs-includes", "qs-min-note", "qs-card-soldout",
  "qs-variants", "qs-variant-label", "qs-variant", "qs-variant-input", "qs-variant-name", "qs-variant-price",
  "qs-line-variant", "qs-summary", "qs-summary-lines", "qs-summary-line", "qs-summary-name", "qs-summary-price", "qs-subtotal", "qs-discount",
  "qs-promo", "qs-promo-msg",
  "qs-banner", "qs-notice", "qs-err",
  "qs-fab", "qs-fab-badge", "qs-drawer-wrap", "qs-drawer", "qs-line", "qs-line-name", "qs-remove", "qs-total",
  "qs-overlay", "qs-modal", "qs-modal-actions", "qs-input",
  "qs-top", "qs-top-grid", "qs-top-card", "qs-head", "qs-rank", "qs-rank-1", "qs-rank-2", "qs-rank-3", "qs-rank-4", "qs-rank-5", "qs-top-name", "qs-top-amt",
  "qs-footer", "qs-footer-brand", "qs-footer-credit", "qs-footer-legal", "qs-footer-legal-link", "qs-buyer-notice",
  "qs-title-link", "qs-card-link", "qs-crumbs", "qs-section-product", "qs-section-related",
  "qs-detail", "qs-detail-media", "qs-detail-body", "qs-detail-category", "qs-detail-name", "qs-detail-price",
  "qs-detail-buy", "qs-detail-actions", "qs-detail-perks", "qs-detail-info", "qs-detail-heading", "qs-detail-desc",
  "qs-related", "qs-related-title",
];

export const RESERVED_CLASSES = ["qs-motd"];

export const PROTECTED_CLASSES = [
  "qs-store", "qs-footer", "qs-footer-brand", "qs-footer-credit", "qs-footer-legal", "qs-footer-legal-link", "qs-buyer-notice",
  "qs-overlay", "qs-modal", "qs-modal-actions", "qs-drawer-wrap", "qs-drawer",
  "qs-banner", "qs-notice", "qs-err", "qs-motd",
];

export const SELECTOR_ELEMENTS = ["a", "b", "button", "h1", "h2", "h3", "img", "input", "p", "small", "span", "strong"];

export const DATA_ATTRIBUTES = {
  "data-header": ENUMS.headerStyle,
  "data-sticky": ["true", "false"],
  "data-hero": ENUMS.heroStyle,
  "data-products": ENUMS.productsLayout,
  "data-cols": ["2", "3", "4"],
  "data-cards": ENUMS.cardStyle,
  "data-nav": ENUMS.navigation,
  "data-footer": ENUMS.footerStyle,
  "data-banners": ENUMS.bannerStyle,
  "data-button": ENUMS.buttonVariant,
  "data-button-shape": ENUMS.buttonShape,
  "data-input": ENUMS.inputStyle,
  "data-card-variant": ENUMS.productCardVariant,
  "data-price-badge": ["true", "false"],
  "data-badge": ENUMS.badgeStyle,
  "data-notice": ENUMS.noticeVariant,
  "data-spacing": ENUMS.spacing,
  "data-card-shadow": ENUMS.shadow,
  "data-btn-shadow": ENUMS.buttonShadow,
  "data-m-cols": ["1", "2"],
  "data-m-header": ENUMS.headerStyle,
  "data-section": [...SECTION_IDS, "product", "related"],
  "data-page": ["home", "product"],
  "data-tone": MOTD_TONES,
  "data-scheme": ENUMS.colorScheme,
  "data-motion": ENUMS.motionLevel,
};

export const DATA_ATTRIBUTE_PATTERNS = {
  "data-palette": PALETTE_ID,
};

export const DOM_CONTRACT = {
  root: "qs-store",
  classes: STORE_CLASSES,
  reserved: RESERVED_CLASSES,
  protected: PROTECTED_CLASSES,
  elements: SELECTOR_ELEMENTS,
  dataAttributes: DATA_ATTRIBUTES,
  dataAttributePatterns: DATA_ATTRIBUTE_PATTERNS,
  sections: SECTION_IDS,
};
