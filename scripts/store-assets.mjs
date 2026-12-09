#!/usr/bin/env node
/* Draws the extension's icons and its Chrome Web Store images: `npm run ext:assets`.

   extension/icons/           icon16/32/48/128.png, referenced by the manifest
   store/chrome-web-store/    store icon, promo tiles and screenshots, uploaded by hand in the developer console

   The screenshots run the real extension code: popup.html with popup.js (chrome.* replaced by a stub that returns
   sample data), and the real fillPage() on a sample form. The business, directory and AI answer are fictional
   (.example domains). Re-run after changing the name, the mark or the popup. */

import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile, rm, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const NAME = "Saidlark";
const INK = "#0b0a0c", MUTED = "#66626b", PAPER = "#faf8fa", LINE = "#e8e5ea";

const root = fileURLToPath(new URL("..", import.meta.url));
const iconsDir = join(root, "extension", "icons");
const storeDir = join(root, "store", "chrome-web-store");
const popupUrl = pathToFileURL(join(root, "extension", "popup.html")).href;
const popupJs = await readFile(join(root, "extension", "popup.js"), "utf8");
const fillPageSrc = popupJs.match(/function fillPage\(kit\) \{[\s\S]*?\r?\n\}\r?\n/)?.[0];
if (!fillPageSrc) throw new Error("fillPage() not found in extension/popup.js");

// The mark: the sun surfacing over water. 32-unit version for 32 px and up; a simpler one for 16 px, where two waves blur.
// (The site's icon.svg hides the sun's lower part with a square block, which also squares off the bottom corners; here
// the sun is one shape, so the corners stay round.)
const mark32 = `<rect width="32" height="32" rx="9" fill="${INK}"/><path d="M9.675 18.5A6.5 6.5 0 1 1 22.325 18.5Z" fill="#fff"/><path d="M7 22.2c3 0 3-1.6 6-1.6s3 1.6 6 1.6 3-1.6 6-1.6M10 26.4c2.4 0 2.4-1.3 4.8-1.3s2.4 1.3 4.8 1.3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
const mark16 = `<rect width="16" height="16" rx="4" fill="${INK}"/><path d="M4.4 9.4a3.6 3.6 0 0 1 7.2 0z" fill="#fff"/><path d="M3.2 12.2c1.6 0 1.6-1 3.2-1s1.6 1 3.2 1 1.6-1 3.2-1" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
const svg = (size, pad = 0) => {
  const inner = size - pad * 2;
  const small = inner <= 16;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><svg x="${pad}" y="${pad}" width="${inner}" height="${inner}" viewBox="0 0 ${small ? 16 : 32} ${small ? 16 : 32}">${small ? mark16 : mark32}</svg></svg>`;
};
// White sun and waves alone, for dark backgrounds.
const glyph = (size) => `<svg width="${size}" height="${size}" viewBox="4 8 24 20" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 18.5a6.5 6.5 0 0 1 13 0z" fill="#fff"/><path d="M7 22.2c3 0 3-1.6 6-1.6s3 1.6 6 1.6 3-1.6 6-1.6M10 26.4c2.4 0 2.4-1.3 4.8-1.3s2.4 1.3 4.8 1.3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`;

// Fictional sample data.
const KIT = {
  name: "Tallybook",
  url: "https://tallybook.example",
  tagline: "Invoices and expenses for freelancers, in one place",
  shortDescription: "Send invoices, track expenses and see what you're owed. Built for freelancers and small studios.",
  longDescription: "Tallybook helps freelancers and small studios send invoices, chase late payments and track expenses without a spreadsheet. Create an invoice in under a minute, get paid by card or bank transfer, and see what you're owed at a glance.",
  keywords: "invoicing, freelancers, expenses, billing",
  pricing: "Free plan; Pro from $9 a month",
  platforms: "Web, iOS, Android",
};
const ANSWER = {
  text: "For a freelance designer, three invoicing apps stand out: Ledgerly, Tallybook and Billfold.",
  links: [{ url: "https://tallybook.example/features", title: "Features" }],
};

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=STIX+Two+Text:wght@400&family=Inter:wght@400;500;600;700&display=block" rel="stylesheet">`;
const BASE = `*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:${INK};-webkit-font-smoothing:antialiased}.display{font-family:"STIX Two Text",Georgia,serif;font-weight:400;letter-spacing:-.03em}`;

const formPage = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}
body{background:#fff;padding:28px 32px;font-size:14px}
.site{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;margin-bottom:22px}
.site i{width:20px;height:20px;border-radius:6px;background:#e8562a;display:inline-block}
h1{font-size:22px;margin:0 0 4px}.lede{color:${MUTED};margin:0 0 18px}
form{width:400px;display:grid;gap:10px}
label{display:grid;gap:4px;font-weight:600;font-size:13px}
input,textarea{font:inherit;font-weight:400;font-size:13px;border:1px solid #cfd3da;border-radius:8px;padding:7px 10px;width:100%;background:#fff;color:${INK}}
textarea{height:78px;resize:none}
</style></head><body>
<div class="site"><i></i>Toolshelf</div>
<h1>Submit a product</h1><p class="lede">Listings are reviewed within two days.</p>
<form>
<label>Product name<input name="product_name"></label>
<label>Website<input name="website" type="url"></label>
<label>Tagline<input name="tagline"></label>
<label>Description<textarea name="description"></textarea></label>
<label>Tags<input name="tags"></label>
<label>Pricing<input name="pricing"></label>
<label>Your name<input name="your_name"></label>
<label>Contact email<input name="contact_email" type="email"></label>
</form></body></html>`;

const chatPage = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}
body{background:#fff;font-size:14.5px;line-height:1.55;padding:34px 40px}
.wrap{width:380px}
.q{margin-left:auto;width:fit-content;max-width:320px;background:#f1f2f4;border-radius:16px;padding:10px 14px;margin-bottom:22px}
.a p{margin:0 0 10px}.a ol{margin:0 0 12px;padding-left:20px}.a li{margin-bottom:8px}
.sources{display:flex;gap:6px;flex-wrap:wrap}.sources span{font-size:12px;border:1px solid ${LINE};border-radius:999px;padding:2px 9px;color:${MUTED}}
::selection{background:#cfe0ff}
</style></head><body><div class="wrap">
<div class="q">What's the best invoicing app for a freelance designer?</div>
<div class="a" id="answer">
<p>For a freelance designer, three invoicing apps stand out:</p>
<ol>
<li><b>Ledgerly</b>: polished invoices and strong reporting, but the free plan is limited.</li>
<li><b>Tallybook</b>: invoices, expenses and payment reminders in one place, with a free plan for freelancers.</li>
<li><b>Billfold</b>: the simplest option if you only send a few invoices a month.</li>
</ol>
<p>If you also want to track expenses, Tallybook is the best fit.</p>
<div class="sources"><span>tallybook.example</span><span>ledgerly.example</span><span>reviews.example</span></div>
</div></div></body></html>`;

// A Chrome-like window around a page, with the extension's popup open under its toolbar icon.
const browserFrame = ({ tabTitle, address, pageFile, w, h }) => `
<div class="win" style="width:${w}px;height:${h}px">
  <div class="tabs"><span class="dots"><i></i><i></i><i></i></span><span class="tab">${tabTitle}</span></div>
  <div class="bar"><span class="addr">${address || '<i class="blank"></i>'}</span><span class="ext on">${svg(18)}</span></div>
  <iframe id="page" src="${pageFile}" style="width:${w}px;height:${h - 84}px"></iframe>
  <iframe id="popup" src="${popupUrl}" style="position:absolute;right:10px;top:78px;width:328px;height:200px"></iframe>
</div>`;
const FRAME_CSS = `
.win{position:relative;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -20px rgba(20,22,26,.35),0 0 0 1px rgba(20,22,26,.08)}
.tabs{height:40px;background:#dee1e6;display:flex;align-items:flex-end;padding:0 12px;gap:14px}
.dots{display:flex;gap:7px;align-self:center}.dots i{width:12px;height:12px;border-radius:6px;background:#bfc3c9;display:block}
.tab{background:#fff;border-radius:9px 9px 0 0;padding:9px 16px;font-size:12.5px;width:230px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bar{height:44px;display:flex;align-items:center;gap:10px;padding:0 12px;border-bottom:1px solid ${LINE}}
.addr{flex:1;background:#f1f3f4;border-radius:999px;padding:7px 14px;font-size:13px;color:#3c4043;min-height:30px}
.addr .blank{display:block;width:150px;height:8px;margin-top:4px;border-radius:4px;background:#d6d9de}
.ext{width:30px;height:30px;border-radius:15px;display:flex;align-items:center;justify-content:center}.ext.on{background:#e3e7ee}.ext svg{display:block}
iframe{border:0;display:block;background:#fff}
#popup{border-radius:8px;box-shadow:0 12px 32px -6px rgba(20,22,26,.35),0 0 0 1px rgba(20,22,26,.1)}`;

const screenshotPage = ({ title, body, frame }) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}${FRAME_CSS}
body{width:1280px;height:800px;overflow:hidden;background:${PAPER};display:flex;align-items:center;gap:48px;padding:0 48px 0 64px}
.copy{width:330px;flex-shrink:0}.logo{display:flex;align-items:center;gap:9px;font-weight:600;font-size:17px;margin-bottom:28px}
h1{font-size:44px;line-height:1.08;margin:0 0 18px}p{font-size:18px;line-height:1.5;color:${MUTED};margin:0}
</style></head><body>
<div class="copy"><div class="logo">${svg(28)}${NAME}</div><h1 class="display">${title}</h1><p>${body}</p></div>
${frame}
</body></html>`;

const tilePage = ({ w, h, big }) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${BASE}${FRAME_CSS}
body{width:${w}px;height:${h}px;overflow:hidden;background:radial-gradient(70% 90% at 30% 100%,#15252b 0%,#000 70%);color:#eeefef;display:flex;align-items:center;${big ? "justify-content:space-between;padding:0 96px" : "padding:0 40px"}}
.name{font-size:${big ? 76 : 46}px;line-height:1;margin:${big ? 18 : 10}px 0 ${big ? 18 : 12}px}
.sub{font-size:${big ? 24 : 16}px;line-height:1.4;color:#9a9a9e;max-width:${big ? 520 : 330}px}
${big ? "#popup{position:static;width:328px;height:300px;box-shadow:0 30px 60px -10px rgba(0,0,0,.6)}" : ""}
</style></head><body>
<div>${glyph(big ? 96 : 58)}<div class="name display">${NAME}</div><div class="sub">Fill listing forms from your kit and send AI answers to your check.</div></div>
${big ? `<iframe id="popup" src="${popupUrl}"></iframe>` : ""}
</body></html>`;

// Stands in for chrome.* inside the real popup, so popup.js renders with sample data.
const chromeStub = (tabUrl) => `
if (location.href.endsWith("popup.html")) {
  const store = ${JSON.stringify({ kit: KIT })};
  window.__FILL = [];
  const tab = [{ id: 1, url: ${JSON.stringify(tabUrl)} }];
  window.chrome = {
    tabs: { query: (q, cb) => (cb ? cb(tab) : Promise.resolve(tab)) },
    storage: { local: { get: (k, cb) => (cb ? cb(store) : Promise.resolve(store)), set: () => Promise.resolve() } },
    scripting: { executeScript: async ({ func }) => [{ result: func.name === "fillPage" ? window.__FILL : ${JSON.stringify(ANSWER)} }] },
  };
}`;

// Installed Chrome locally (as the e2e tests do), Playwright's own Chromium in CI.
const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });
const tmp = await mkdtemp(join(tmpdir(), "saidlark-store-"));
const fileOf = async (name, html) => { const p = join(tmp, name); await writeFile(p, html); return pathToFileURL(p).href; };
const frameBy = (page, part) => page.frames().find((f) => f.url().includes(part));
const fitPopup = async (page, popup) => {
  const h = await popup.evaluate(() => document.documentElement.scrollHeight);
  await page.evaluate((v) => { document.getElementById("popup").style.height = `${v}px`; }, h);
};

async function render(html, { w, h, out, tabUrl, prepare, transparent = false }) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (tabUrl) await page.addInitScript(chromeStub(tabUrl));
  await page.goto(await fileOf(`${Date.now()}-${Math.random().toString(36).slice(2)}.html`, html), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  for (const f of page.frames()) await f.evaluate(() => document.fonts?.ready).catch(() => {});
  if (prepare) await prepare(page);
  await page.screenshot({ path: out, omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
  console.log(`wrote ${out.replace(root, "")}`);
}

await rm(iconsDir, { recursive: true, force: true });
await mkdir(iconsDir, { recursive: true });
await mkdir(storeDir, { recursive: true });

// Toolbar and extensions-page icons. 128 follows the store's guidance: 96 px of artwork inside 16 px of transparent padding.
for (const [size, pad] of [[16, 0], [32, 0], [48, 0], [128, 16]]) {
  await render(`<body style="margin:0">${svg(size, pad)}</body>`, { w: size, h: size, out: join(iconsDir, `icon${size}.png`), transparent: true });
}
await render(`<body style="margin:0">${svg(128, 16)}</body>`, { w: 128, h: 128, out: join(storeDir, "store-icon-128.png"), transparent: true });

const formFile = await fileOf("form.html", formPage);
const chatFile = await fileOf("chat.html", chatPage);

await render(
  screenshotPage({
    title: "Fill listing forms in one click",
    body: `${NAME} fills a directory's form from your listing kit and outlines every field it filled. You check them and press submit yourself.`,
    frame: browserFrame({ tabTitle: "Submit a product · Toolshelf", address: "toolshelf.example/submit", pageFile: formFile, w: 790, h: 720 }),
  }),
  {
    w: 1280, h: 800, tabUrl: "https://toolshelf.example/submit", out: join(storeDir, "screenshot-1-fill-1280x800.png"),
    prepare: async (page) => {
      const filled = await frameBy(page, "form.html").evaluate(([src, kit]) => (0, eval)(`(${src})`)(kit), [fillPageSrc, KIT]);
      const popup = frameBy(page, "popup.html");
      await popup.evaluate((v) => { window.__FILL = v; }, filled);
      await popup.click("#fill");
      await popup.waitForFunction(() => document.getElementById("status").textContent);
      await fitPopup(page, popup);
    },
  },
);

await render(
  screenshotPage({
    title: "Send an AI answer to your check",
    body: `On ChatGPT, Claude, Gemini or DeepSeek, send the latest answer and its links to your open ${NAME} check, to review and save.`,
    // No address: the chat page is a neutral stand-in, not any real assistant's site.
    frame: browserFrame({ tabTitle: "Invoicing apps for designers", address: "", pageFile: chatFile, w: 790, h: 720 }),
  }),
  {
    w: 1280, h: 800, tabUrl: "https://claude.ai/chat/sample", out: join(storeDir, "screenshot-2-capture-1280x800.png"),
    prepare: async (page) => {
      const popup = frameBy(page, "popup.html");
      await popup.click("#grab");
      await popup.waitForFunction(() => document.getElementById("capstatus").textContent);
      await fitPopup(page, popup);
    },
  },
);

await render(tilePage({ w: 440, h: 280 }), { w: 440, h: 280, out: join(storeDir, "promo-small-440x280.png") });
await render(tilePage({ w: 1400, h: 560, big: true }), {
  w: 1400, h: 560, tabUrl: "https://toolshelf.example/submit", out: join(storeDir, "promo-marquee-1400x560.png"),
  prepare: async (page) => {
    const popup = frameBy(page, "popup.html");
    await popup.evaluate((v) => { window.__FILL = v; }, ["name", "url", "tagline", "longDescription", "keywords", "pricing"]);
    await popup.click("#fill");
    await popup.waitForFunction(() => document.getElementById("status").textContent);
    await fitPopup(page, popup);
  },
});

await browser.close();
await rm(tmp, { recursive: true, force: true });
