import type { Metadata } from "next";
import { PageHead, SitePage } from "@/components/site/SiteChrome";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What's new in Saidlark.",
  alternates: { canonical: "/changelog" },
};

const ENTRIES = [
  { date: "2026-12-09", title: "Surfaced is now Saidlark", items: [
    "New name, same tool. Your saved checks, listing kits and submission progress carry over; there's nothing to do.",
    "A new look: serif headlines and a violet accent, and a dark mode. It follows your device's setting unless you pick Light or Dark with the theme switch in the header, the footer or the app's sidebar.",
    "The reader is now SaidlarkBot. robots.txt rules written for SurfacedBot are still obeyed.",
  ] },
  { date: "2026-11-19", title: "Fewer false matches", items: [
    "A brand name that's also an ordinary word (Notion, Wave, Harvest) now counts only where the answer writes it as a name, with a capital. \"The notion of…\" or \"a new wave of…\" no longer counts as being named.",
    "Names in capitals, web addresses and brands that are written in lower case still count as before.",
    "Answers you saved earlier are checked again the next time you open Surfaced, and scores update. If a verdict changes, the check says so.",
  ] },
  { date: "2026-11-17", title: "Listing text for each site", items: [
    "Text for this site: every place on your submission list now has its own version of your listing kit, cut to that site's limits and written the way it expects: a launch post and first comment for launch sites, a one-line entry for GitHub lists, a post that says you made it for Reddit, a short pitch for newsletters and press.",
    "Each version only rearranges and shortens what's in your kit; nothing is added. Send it to the browser extension in one click.",
    "The free tools now answer the common questions about AI crawlers, llms.txt and structured data directly.",
  ] },
  { date: "2026-11-13", title: "Estimate mode (experimental)", items: [
    "A third way to get a score: no AI is asked. Surfaced reads the pages AIs lean on for your questions and estimates how often you'd be named, with a likely range.",
    "Uses the pages your saved answers cited, or pages you add for a question. When a check has real answers too, the estimate is compared with them.",
    "Estimates are always labelled, and never change or replace your saved answers.",
  ] },
  { date: "2026-11-12", title: "Cited pages, an overview and PDF reports", items: [
    "Cited pages: see which pages the AIs cite, which of them name you, and which name your competitors. Submit or pitch the ones you're missing from.",
    "Overview tab: your score with its likely range, where you're named, and what to do next.",
    "Check your listings: paste the address of a live listing and Surfaced confirms it names you and how it links to your site.",
    "Save any tab of a check as a PDF.",
    "Paste answers from Perplexity, Copilot and Google's AI Mode too (optional).",
    "Each check has its own settings: export it or delete it.",
    "SurfacedBot, the reader behind cited pages and listing checks, follows robots.txt. See /bot.",
  ] },
  { date: "2026-11-12", title: "Free tools, guides and a safer app", items: [
    "Three free tools: AI crawler check, llms.txt generator and JSON-LD generator.",
    "Guides to the directories, launch sites and marketplaces worth submitting to.",
    "Competitor share of voice: how often each name appears across all answers.",
    "Stopping a check now stops it everywhere, and a check that ends early says so.",
    "Editing a question asks whether to keep its answers; re-reading your site keeps your questions unless you choose to replace them.",
    "Unsent pasted answers are kept per question when you switch tabs.",
    "Brand matching handles accents and languages written without spaces.",
    "Browser extension: capture an answer from ChatGPT, Claude, Gemini or DeepSeek and send it to Surfaced.",
    "Delete all data in this browser from Settings.",
    "Pricing page, how-it-works page and draft legal pages.",
  ] },
  { date: "2026-11-12", title: "Surfaced launches with free mode", items: [
    "Check whether ChatGPT, Claude, Gemini and DeepSeek name your business, using your own AI accounts.",
    "A score you can check, with the sentence that named you and who was named instead.",
    "A ranked list of places to submit, a listing kit, and a form-filling browser extension.",
  ] },
];

const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function Changelog() {
  return (
    <SitePage>
      <PageHead eyebrow="Changelog" title="What's new" />
      <div className="mx-auto max-w-3xl space-y-12 px-5 pb-20 sm:px-8">
        {ENTRIES.map((e, i) => (
          <section key={i} aria-labelledby={`cl-${i}`} className="border-t border-line pt-6">
            <time dateTime={e.date} className="text-sm text-muted">{fmt(e.date)}</time>
            <h2 id={`cl-${i}`} className="mt-1 text-xl font-semibold">{e.title}</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">{e.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        ))}
      </div>
    </SitePage>
  );
}
