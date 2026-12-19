/* Turns the downloaded Submitlist catalog into the trimmed copy the app ships. The download is another project's data,
   so every field is checked: an unexpected value stops the sync with a message instead of reaching the app. */

const TYPES = ["subreddit", "marketplace", "directory", "citation", "community", "product-launch-site", "github", "newsletter"];
const PRICING = ["unknown", "paid", "free"];
const LINKS = ["unknown", "nofollow", "dofollow"];
const PROMOTION = ["unknown", "restricted", "direct_post", "promo_thread", "mod_approval", "comments_only"];

// Only http(s) links reach the app (F-05): anything else is dropped.
const web = (u) => { try { const x = new URL(String(u ?? "").trim()); return x.protocol === "https:" || x.protocol === "http:" ? x.toString() : undefined; } catch { return undefined; } };

export function cleanDestinations(raw) {
  if (!Array.isArray(raw?.destinations)) throw new Error("The catalog has no list of destinations.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.synced_on)) throw new Error("The catalog's synced_on is not a date.");
  const seen = new Set();

  const destinations = raw.destinations
    .map((d) => ({ d, submit: web(d.submission_url), site: web(d.website_url) }))
    .filter(({ submit, site }) => submit || site)
    .map(({ d, submit, site }) => {
      const fail = (field, value) => { throw new Error(`Unexpected ${field} in destination ${JSON.stringify(d.slug)}: ${JSON.stringify(value)}`); };
      const text = (field, value, max) => (typeof value === "string" && value.length <= max ? value : fail(field, value));
      const oneOf = (field, value, allowed) => (allowed.includes(value) ? value : fail(field, value));
      const count = (field, value) => (value == null ? undefined : Number.isFinite(value) && value >= 0 ? value : fail(field, value));

      if (typeof d.slug !== "string" || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(d.slug)) fail("slug", d.slug);
      if (seen.has(d.slug)) fail("repeated slug", d.slug);
      seen.add(d.slug);
      const categories = d.categories || [];
      if (!Array.isArray(categories)) fail("categories", categories);

      return {
        slug: d.slug,
        name: text("name", d.name, 200),
        type: oneOf("type", d.type, TYPES),
        url: submit || site,
        site: site || submit,
        description: text("description", d.description || "", 20_000).slice(0, 220),
        pricing: oneOf("pricing", d.pricing, PRICING),
        pricingNote: d.pricing_note ? text("pricing_note", d.pricing_note, 1000) : undefined,
        link: oneOf("link_type", d.link_type, LINKS),
        dr: count("domain_rating", d.domain_rating),
        traffic: count("monthly_traffic", d.monthly_traffic),
        categories: categories.map((c) => text("category", c, 60)),
        eligibility: d.eligibility ? text("eligibility", d.eligibility, 2000) : undefined,
        promotion: d.subreddit?.promotion_mode == null ? undefined : oneOf("promotion_mode", d.subreddit.promotion_mode, PROMOTION),
        rules: web(d.subreddit?.rules_url),
      };
    });

  return { source: "submitlist.io (CC0)", syncedOn: raw.synced_on, destinations };
}
