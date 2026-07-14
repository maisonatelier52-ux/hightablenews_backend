const slugifyLib = require("slugify");

/**
 * Generates an SEO-friendly slug. Mirrors the frontend's slug logic:
 * lowercase, trims, replaces spaces/underscores with a single hyphen,
 * strips any character that isn't a-z, 0-9 or hyphen, and collapses
 * repeated hyphens.
 */
function slugify(text = "") {
  return slugifyLib(String(text), {
    lower: true,
    strict: true, // strips special characters
    trim: true,
  });
}

/**
 * Given a base string and a "does this slug already exist" checker
 * function, returns a guaranteed-unique slug by appending -2, -3, etc.
 * `existsFn` should be an async function that takes a slug and returns
 * true/false (excluding the current document's own id when updating).
 */
async function generateUniqueSlug(text, existsFn) {
  const base = slugify(text) || "item";
  let candidate = base;
  let counter = 2;

  // eslint-disable-next-line no-await-in-loop
  while (await existsFn(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

module.exports = { slugify, generateUniqueSlug };
