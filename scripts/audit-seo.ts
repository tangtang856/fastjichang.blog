import fs from "node:fs";
import path from "node:path";

const DIST = path.join(process.cwd(), "dist");
const SITE_URL = "https://fastjichang.blog";

function walkHtml(dir: string, base = ""): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkHtml(full, rel));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      out.push(rel.replace(/\\/g, "/"));
    }
  }
  return out.sort();
}

export function runSeoAudit() {
  if (!fs.existsSync(DIST)) {
    throw new Error("dist/ does not exist. Run npm run build first.");
  }

  const files = walkHtml(DIST);
  const issues: string[] = [];
  const titles = new Map<string, string[]>();
  const canonicals = new Set<string>();

  for (const rel of files) {
    const html = fs.readFileSync(path.join(DIST, rel), "utf8");
    const is404 = rel === "404.html";

    // Title
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "";
    if (!title) {
      issues.push(`[Missing Title] ${rel}`);
    } else if (!is404) {
      const list = titles.get(title) || [];
      list.push(rel);
      titles.set(title, list);
    }

    // Meta Description
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    const desc = descMatch ? descMatch[1].trim() : "";
    if (!desc) {
      issues.push(`[Missing Description] ${rel}`);
    }

    // Meta Keywords (TDK completeness)
    const kwMatch = html.match(/<meta\s+name="keywords"\s+content="([^"]*)"/i);
    const kw = kwMatch ? kwMatch[1].trim() : "";
    if (!kw) {
      issues.push(`[Missing Keywords] ${rel}`);
    }

    // H1 count
    const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
    if (h1Matches.length === 0) {
      issues.push(`[Missing H1] ${rel}`);
    } else if (h1Matches.length > 1) {
      issues.push(`[Multiple H1 (${h1Matches.length})] ${rel}`);
    }

    // Canonical
    const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
    const canonical = canMatch ? canMatch[1].trim() : "";
    if (!canonical || !canonical.startsWith(SITE_URL) || canonical.includes("localhost")) {
      issues.push(`[Invalid Canonical (${canonical})] ${rel}`);
    } else if (!is404) {
      canonicals.add(canonical);
    }

    // Robots
    const robMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
    const robots = robMatch ? robMatch[1].trim().toLowerCase() : "";
    if (is404 && !robots.includes("noindex")) {
      issues.push(`[404 Missing noindex] ${rel}`);
    }
    if (!is404 && robots !== "index, follow") {
      issues.push(`[Unexpected Robots (${robots})] ${rel}`);
    }

    // JSON-LD Schema validation
    const ldRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = ldRegex.exec(html)) !== null) {
      try {
        const parsed = JSON.parse(m[1]);
        if (!parsed["@context"] || !parsed["@type"]) {
          issues.push(`[Invalid Schema Fields] ${rel}`);
        }
      } catch (e: any) {
        issues.push(`[Broken JSON-LD (${e.message})] ${rel}`);
      }
    }
  }

  for (const [title, pages] of titles.entries()) {
    if (pages.length > 1) {
      issues.push(`[Duplicate Title] "${title}" shared by: ${pages.join(", ")}`);
    }
  }

  // Sitemap validation
  const sitemapIndexPath = path.join(DIST, "sitemap-index.xml");
  const sitemapPath = path.join(DIST, "sitemap.xml");
  if (!fs.existsSync(sitemapIndexPath) || !fs.existsSync(sitemapPath)) {
    issues.push("[Missing Sitemap] sitemap-index.xml or sitemap.xml missing in dist/");
  } else {
    const smIndex = fs.readFileSync(sitemapIndexPath, "utf8");
    const sm = fs.readFileSync(sitemapPath, "utf8");
    if (!smIndex.includes(`${SITE_URL}/sitemap.xml`)) {
      issues.push("[Invalid Sitemap Index] Does not reference https://fastjichang.blog/sitemap.xml");
    }
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1].trim());
    if (locs.some((u) => u.includes("404.html") || u.includes("localhost") || !u.startsWith(SITE_URL))) {
      issues.push("[Invalid Sitemap URL] Sitemap contains 404, localhost, or non-production URL");
    }
    if (new Set(locs).size !== locs.length) {
      issues.push("[Duplicate Sitemap URL] Duplicate <loc> found in sitemap.xml");
    }
    if (locs.length !== canonicals.size) {
      issues.push(`[Sitemap Count Mismatch] Sitemap has ${locs.length} URLs vs ${canonicals.size} formal pages`);
    }
  }

  // robots.txt check
  const robotsTxtPath = path.join(DIST, "robots.txt");
  if (!fs.existsSync(robotsTxtPath)) {
    issues.push("[Missing robots.txt]");
  } else {
    const rtxt = fs.readFileSync(robotsTxtPath, "utf8");
    if (!rtxt.includes(`Sitemap: ${SITE_URL}/sitemap-index.xml`)) {
      issues.push("[Invalid robots.txt] Missing Sitemap declaration");
    }
  }

  return {
    totalPages: files.length,
    formalPages: canonicals.size,
    issues
  };
}

if (process.argv[1]?.endsWith("audit-seo.ts")) {
  const res = runSeoAudit();
  console.log(`SEO Audit scanned ${res.totalPages} pages (${res.formalPages} formal).`);
  if (res.issues.length > 0) {
    console.error("SEO Audit FAILED:\n" + res.issues.join("\n"));
    process.exit(1);
  }
  console.log("SEO Audit PASSED (0 issues).");
}
