import { describe, expect, it } from "vitest";
import { decodeEntities } from "@/lib/html-entities";
import { parsePage } from "@/lib/site";
import { pageText } from "@/server/crawl";

describe("HTML entities", () => {
  it("decodes the common ones", () => {
    expect(decodeEntities("Tom &amp; Jo&#39;s &lt;b&gt; &quot;x&quot;&nbsp;it&apos;s")).toBe("Tom & Jo's <b> \"x\" it's");
  });

  it("decodes each entity once, so escaped markup stays text", () => {
    expect(decodeEntities("&amp;lt;b&amp;gt; &amp;amp; &amp;quot;")).toBe("&lt;b&gt; &amp; &quot;");
    expect(pageText("<p>Write &amp;lt;title&amp;gt; first</p>")).toContain("Write &lt;title&gt; first");
    expect(parsePage("<title>Using &amp;amp; in HTML</title>", "https://a.com/").title).toBe("Using &amp; in HTML");
  });

  it("leaves unknown entities and bare ampersands alone", () => {
    expect(decodeEntities("R&D &copy; &toString; AT&T")).toBe("R&D &copy; &toString; AT&T");
  });
});
