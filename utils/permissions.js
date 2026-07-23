/**
 * Single source of truth for every toggle-able admin-panel page.
 * Dashboard excluded on purpose — always visible to any signed-in admin.
 */
const PERMISSION_GROUPS = [
  {
    label: "Content",
    keys: [
      { key: "articles", label: "Articles" },
      { key: "categories", label: "Categories" },
      { key: "authors", label: "Authors" },
      { key: "pages", label: "Pages" },
      { key: "media", label: "Media Library" },
    ],
  },
  {
    label: "Builders",
    keys: [
      { key: "headerBuilder", label: "Header Builder" },
      { key: "footerBuilder", label: "Footer Builder" },
      { key: "homepageBuilder", label: "Homepage Builder" },
      { key: "categoryPageBuilder", label: "Category Page Builder" },
      { key: "articleDetailBuilder", label: "Article Detail Builder" },
      { key: "authorDetailBuilder", label: "Author Detail Builder" },
    ],
  },
  {
    label: "Admin",
    keys: [
      { key: "subscribers", label: "Subscribers" },
      { key: "sitemap", label: "Sitemap & Robots" },
      { key: "settings", label: "Settings" },
    ],
  },
];

const PERMISSION_KEYS = PERMISSION_GROUPS.flatMap((g) => g.keys.map((k) => k.key));

/** Returns a fresh { key: value } map for every known permission key. */
function defaultPermissions(value = false) {
  const obj = {};
  for (const key of PERMISSION_KEYS) obj[key] = value;
  return obj;
}

module.exports = { PERMISSION_GROUPS, PERMISSION_KEYS, defaultPermissions };