import chromium from "@sparticuz/chromium";
import { chromium as playwrightChromium } from "playwright-core";

export interface ViewResult {
  position: number;
  type: "blog" | "cafe" | "influencer" | "other";
  typeRank: number | null;
  username: string;
  postUrl: string;
  linkDomain: string;
  author: string;
  snippet: string;
}

export function normalize(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^m\./, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

export function parseTarget(input: string): {
  blogId: string | null;
  cafeName: string | null;
  domain: string | null;
  normalized: string;
} {
  const n = normalize(input);

  const blogMatch = n.match(/^blog\.naver\.com\/([a-z0-9_-]+)/);
  if (blogMatch) {
    return { blogId: blogMatch[1], cafeName: null, domain: null, normalized: n };
  }

  const cafeMatch = n.match(/^cafe\.naver\.com\/([a-z0-9_-]+)/);
  if (cafeMatch) {
    return { blogId: null, cafeName: cafeMatch[1], domain: null, normalized: n };
  }

  if (!n.includes(".")) {
    return { blogId: n.split("/")[0], cafeName: null, domain: null, normalized: n };
  }

  const domain = n.split("/")[0];
  return { blogId: null, cafeName: null, domain, normalized: n };
}

export function matchTarget(
  results: ViewResult[],
  target: ReturnType<typeof parseTarget>
): ViewResult | undefined {
  if (target.blogId) {
    return results.find(
      (r) => r.type === "blog" && r.username === target.blogId
    );
  } else if (target.cafeName) {
    return results.find(
      (r) => r.type === "cafe" && r.username === target.cafeName
    );
  } else if (target.domain) {
    return results.find((r) => {
      if (r.linkDomain === target.domain) return true;
      if (r.linkDomain && target.normalized.includes(r.linkDomain)) return true;
      if (r.linkDomain && r.linkDomain.includes(target.domain!)) return true;
      return false;
    });
  }
  return undefined;
}

export async function scrapeNaverView(keyword: string): Promise<ViewResult[]> {
  let browser = null;
  try {
    const encodedKeyword = encodeURIComponent(keyword);
    const searchUrl = `https://search.naver.com/search.naver?where=view&sm=tab_jum&query=${encodedKeyword}`;

    const executablePath = await chromium.executablePath();
    browser = await playwrightChromium.launch({
      args: chromium.args,
      executablePath,
      headless: true,
    });
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto(searchUrl, { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(2000);

    for (let i = 0; i < 12; i++) {
      await page.evaluate(() => window.scrollBy(0, 1500));
      await page.waitForTimeout(500);
    }

    const results: ViewResult[] = await page.evaluate(() => {
      const items = document.querySelectorAll('[data-template-id="ugcItem"]');
      const allResults: ViewResult[] = [];
      let blogRank = 0;
      let cafeRank = 0;

      items.forEach((item, index) => {
        const allLinks = item.querySelectorAll("a[href]");

        let type: "blog" | "cafe" | "influencer" | "other" = "other";
        let username = "";
        let postUrl = "";
        let linkDomain = "";

        const externalHrefs: string[] = [];

        for (const link of allLinks) {
          const href = link.getAttribute("href") || "";
          if (!href.startsWith("http")) continue;

          try {
            const u = new URL(href);
            if (u.hostname === "search.naver.com") continue;
          } catch { continue; }

          externalHrefs.push(href);

          const blogMatch = href.match(
            /https?:\/\/(?:m\.)?blog\.naver\.com\/([a-zA-Z0-9_-]+)(?:\/(\d+))?/
          );
          if (blogMatch && type === "other") {
            type = "blog";
            username = blogMatch[1].toLowerCase();
            if (blogMatch[2]) {
              postUrl = `https://blog.naver.com/${blogMatch[1]}/${blogMatch[2]}`;
            }
            linkDomain = "blog.naver.com";
          }

          const cafeMatch = href.match(
            /https?:\/\/(?:m\.)?cafe\.naver\.com\/([a-zA-Z0-9_-]+)(?:\/(\d+))?/
          );
          if (cafeMatch && type === "other") {
            type = "cafe";
            username = cafeMatch[1].toLowerCase();
            if (cafeMatch[2]) {
              postUrl = `https://cafe.naver.com/${cafeMatch[1]}/${cafeMatch[2]}`;
            }
            linkDomain = "cafe.naver.com";
          }

          if (href.includes("in.naver.com") && type === "other") {
            type = "influencer";
            linkDomain = "in.naver.com";
          }
        }

        if (type === "other") {
          for (const href of externalHrefs) {
            try {
              const u = new URL(href);
              const host = u.hostname.replace(/^www\./, "").replace(/^m\./, "");
              if (host === "naver.com" || host.endsWith(".naver.com")) continue;
              linkDomain = host;
              postUrl = href;
              break;
            } catch { /* skip */ }
          }
        }

        if (type === "blog") blogRank++;
        if (type === "cafe") cafeRank++;

        let typeRank: number | null = null;
        if (type === "blog") typeRank = blogRank;
        if (type === "cafe") typeRank = cafeRank;

        let author = "";
        for (const link of allLinks) {
          const href = link.getAttribute("href") || "";
          if (href.includes("search.naver.com")) continue;
          if (!href.startsWith("http")) continue;

          const isSourceLink =
            href.includes("blog.naver.com") ||
            href.includes("cafe.naver.com") ||
            href.includes("in.naver.com") ||
            href.includes("tistory.com") ||
            href.includes("brunch.co.kr");

          if (!isSourceLink && type !== "other") continue;

          const text = (link.textContent || "").trim();
          if (
            text.length > 0 &&
            text.length < 30 &&
            !/\d{4}\.\d{2}\.\d{2}/.test(text) &&
            !/^\d+[주일]/.test(text) &&
            !/^\d+$/.test(text) &&
            !text.includes("Keep") &&
            !text.includes("저장") &&
            !text.includes("바로가기") &&
            !text.includes("http")
          ) {
            author = text;
            break;
          }
        }

        if (!author) {
          const titleEl = item.querySelector('[class*="title"]');
          if (titleEl) {
            const t = (titleEl.textContent || "").trim();
            if (t.length > 0 && t.length < 60) author = t;
          }
        }

        let snippet = "";
        const descEl = item.querySelector('[class*="fds-ugc-ellipsis"]');
        if (descEl) {
          snippet = (descEl.textContent || "").trim().substring(0, 80);
        }

        allResults.push({
          position: index + 1,
          type,
          typeRank,
          username,
          postUrl,
          linkDomain,
          author: author || username || linkDomain || type,
          snippet,
        });
      });

      return allResults;
    });

    return results;
  } finally {
    if (browser) await browser.close();
  }
}
