import { describe, expect, it } from "vitest";
import shipped from "../../data/destinations.json";
import { cleanDestinations } from "../../scripts/clean-destinations.mjs";

const entry = (over: Record<string, unknown> = {}) => ({
  slug: "example-dir", name: "Example", type: "directory", submission_url: "https://example.com/submit", website_url: "https://example.com/",
  description: "A directory.", pricing: "free", link_type: "dofollow", categories: ["ai"], ...over,
});
const clean = (...destinations: unknown[]) => cleanDestinations({ synced_on: "2026-11-09", destinations });

describe("catalog sync", () => {
  it("keeps every shipped entry, changing only how links are written", () => {
    type Row = { slug: string; url: string; site: string; pricingNote?: string; link: string; dr?: number; traffic?: number; promotion?: string; rules?: string };
    const raw = (shipped.destinations as Row[]).map(({ url, site, pricingNote, link, dr, traffic, promotion, rules, ...same }) => ({
      ...same, submission_url: url, website_url: site, pricing_note: pricingNote, link_type: link, domain_rating: dr, monthly_traffic: traffic,
      subreddit: promotion ? { promotion_mode: promotion, rules_url: rules } : undefined,
    }));
    const out = cleanDestinations({ synced_on: shipped.syncedOn, destinations: raw }).destinations;
    // Links are normalised ("https://a.com" gains its slash). Slugs rather than entries, so a failure stays readable.
    const link = (u?: string) => (u ? new URL(u).toString() : undefined);
    const want = (shipped.destinations as Row[]).map((d) => JSON.stringify({ ...d, url: link(d.url), site: link(d.site), rules: link(d.rules) }));
    expect(out).toHaveLength(want.length);
    expect(out.filter((d, i) => JSON.stringify(d) !== want[i]).map((d) => d.slug)).toEqual([]);
  });

  it("drops entries without a web link, and links that aren't http(s)", () => {
    const { destinations } = clean(entry({ submission_url: "javascript:alert(1)" }), entry({ slug: "none", submission_url: "data:text/html,x", website_url: null }));
    expect(destinations.map((d) => [d.slug, d.url])).toEqual([["example-dir", "https://example.com/"]]);
  });

  it.each([
    ["slug", { slug: "../../etc" }], ["name", { name: { toString: "x" } }], ["type", { type: "malware" }], ["pricing", { pricing: 5 }],
    ["link_type", { link_type: "x" }], ["domain_rating", { domain_rating: "90" }], ["categories", { categories: "ai" }],
    ["category", { categories: [{}] }], ["promotion_mode", { subreddit: { promotion_mode: "spam" } }], ["description", { description: "x".repeat(20_001) }],
  ])("stops on an unexpected %s", (field, over) => {
    expect(() => clean(entry(over))).toThrow(`Unexpected ${field}`);
  });

  it("stops on repeated slugs and on a file that isn't the catalog", () => {
    expect(() => clean(entry(), entry())).toThrow("repeated slug");
    expect(() => cleanDestinations({ message: "Not Found" })).toThrow("no list of destinations");
    expect(() => cleanDestinations({ synced_on: "<b>", destinations: [] })).toThrow("not a date");
  });
});
