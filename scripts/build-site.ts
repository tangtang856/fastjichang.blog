import fs from "node:fs";
import path from "node:path";
import { airports } from "../src/data/airports.ts";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const SITE_URL = "https://fastjichang.blog";

const PUBLIC_DIRS = [
  "css",
  "js",
  "images",
  "recommend",
  "ranking",
  "airport",
  "review",
  "compare",
  "guides",
  "blog",
  "glossary",
  "about",
  "contact",
  "editorial-policy",
  "privacy-policy",
  "disclaimer"
];

function walkHtmlFiles(dir: string, baseRel = ""): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = baseRel ? `${baseRel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (["node_modules", "dist", ".git", "scripts", "src", "docs"].includes(entry.name)) continue;
      results.push(...walkHtmlFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(rel.replace(/\\/g, "/"));
    }
  }
  return results;
}

function extractTag(html: string, regex: RegExp): string {
  const m = html.match(regex);
  return m ? m[1].trim() : "";
}

function categoryForUrl(rel: string): string {
  if (rel === "index.html") return "首页";
  if (rel.startsWith("recommend/")) return "场景推荐";
  if (rel.startsWith("ranking/")) return "排行榜";
  if (rel.startsWith("airport/")) return "服务商资料";
  if (rel.startsWith("review/")) return "独立评测";
  if (rel.startsWith("compare/")) return "对比工具";
  if (rel.startsWith("guides/")) return "使用教程";
  if (rel.startsWith("blog/")) return "选择指南";
  if (rel.startsWith("glossary/")) return "知识百科";
  return "站点信息";
}

function canonicalFromRel(rel: string): string {
  if (rel === "index.html") return `${SITE_URL}/`;
  return `${SITE_URL}/${rel.replace(/\/index\.html$/, "/")}`;
}

function main() {
  // 1. Sync js/airports-data.js from src/data/airports.ts
  const airportsDataJs = `/* Auto-synced from src/data/airports.ts — do not edit manually */\nwindow.FASTJICHANG_AIRPORTS = ${JSON.stringify(
    airports,
    null,
    2
  )};\n`;
  fs.writeFileSync(path.join(ROOT, "js/airports-data.js"), airportsDataJs, "utf8");

  // 2. Scan formal HTML pages -> build search-index.js & sitemap.xml
  const allHtml = walkHtmlFiles(ROOT).sort();
  const searchEntries: { title: string; desc: string; url: string; category: string }[] = [];
  const sitemapEntries: { loc: string; lastmod: string }[] = [];
  const seenCanonicals = new Set<string>();

  for (const rel of allHtml) {
    const full = path.join(ROOT, rel);
    const html = fs.readFileSync(full, "utf8");
    const robots = extractTag(html, /<meta\s+name="robots"\s+content="([^"]+)"/i);
    if (rel === "404.html" || robots.toLowerCase().includes("noindex")) {
      continue;
    }

    const title = extractTag(html, /<title>([^<]+)<\/title>/i).replace(/\s*\|\s*FastJichang$/, "");
    const desc = extractTag(html, /<meta\s+name="description"\s+content="([^"]+)"/i);
    const canonical = extractTag(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i) || canonicalFromRel(rel);

    searchEntries.push({
      title,
      desc,
      url: rel,
      category: categoryForUrl(rel)
    });

    if (!seenCanonicals.has(canonical)) {
      seenCanonicals.add(canonical);
      const stat = fs.statSync(full);
      const lastmod = stat.mtime.toISOString().split("T")[0];
      sitemapEntries.push({ loc: canonical, lastmod });
    }
  }

  const searchIndexJs = `/* Auto-synced search index */\nwindow.FASTJICHANG_SEARCH_INDEX = ${JSON.stringify(
    searchEntries,
    null,
    2
  )};\n`;
  fs.writeFileSync(path.join(ROOT, "js/search-index.js"), searchIndexJs, "utf8");

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`)
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemapXml, "utf8");

  const today = new Date().toISOString().split("T")[0];
  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap-index.xml"), sitemapIndexXml, "utf8");

  // 3. Copy static site files to dist/ for Cloudflare Pages
  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST, { recursive: true });

  const rootFiles = [
    "index.html",
    "404.html",
    "robots.txt",
    "sitemap.xml",
    "sitemap-index.xml",
    "8f3c9d1e4a7b2056c8d3e9f1a4b7c205.txt"
  ];
  for (const f of rootFiles) {
    const srcFile = path.join(ROOT, f);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(DIST, f));
    }
  }
  for (const dir of PUBLIC_DIRS) {
    const srcDir = path.join(ROOT, dir);
    if (fs.existsSync(srcDir)) {
      fs.cpSync(srcDir, path.join(DIST, dir), { recursive: true });
    }
  }

  console.log(
    `Build complete: ${sitemapEntries.length} formal URLs indexed, dist/ generated cleanly.`
  );
}

main();
