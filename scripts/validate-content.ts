import fs from "node:fs";
import path from "node:path";
import { airports } from "../src/data/airports.ts";

const DIST = path.join(process.cwd(), "dist");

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

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function runContentValidation() {
  if (!fs.existsSync(DIST)) {
    throw new Error("dist/ does not exist. Run npm run build first.");
  }

  const files = walkHtml(DIST);
  const issues: string[] = [];
  const h1Set = new Map<string, string[]>();

  // 1. Validate airports database integrity
  for (const a of airports) {
    if (!a.id || !a.name || !a.slug || !a.description) {
      issues.push(`[Invalid Airport Entry] Missing required identity fields: ${a.slug || a.id}`);
    }
    if (!a.sources || a.sources.length === 0) {
      issues.push(`[Missing Sources] Airport ${a.slug} has no sources listed`);
    }
    if (!a.lastVerified) {
      issues.push(`[Missing lastVerified] Airport ${a.slug}`);
    }
  }

  // 2. Validate rendered HTML pages
  for (const rel of files) {
    const html = fs.readFileSync(path.join(DIST, rel), "utf8");
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainText = stripTags(mainMatch ? mainMatch[1] : html);

    if (rel !== "404.html" && mainText.length < 180) {
      issues.push(`[Thin/Blank Page (${mainText.length} chars)] ${rel}`);
    }

    if (/\{\{[^}]+\}\}/.test(html)) {
      issues.push(`[Unreplaced Template Variable {{...}}] ${rel}`);
    }

    // Disallow localhost / example.com anywhere, and disallow 127.0.0.1 inside links/canonicals/scripts/meta URLs
    if (/\b(?:localhost|example\.com)\b/i.test(html)) {
      issues.push(`[Disallowed Test Domain / localhost Reference] ${rel}`);
    }
    const attrUrls = [...html.matchAll(/(?:href|src|content)="([^"]+)"/gi)].map((m) => m[1]);
    if (attrUrls.some((u) => /\b127\.0\.0\.1\b/.test(u))) {
      issues.push(`[Disallowed 127.0.0.1 in HTML Attribute] ${rel}`);
    }

    const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1Match && rel !== "404.html") {
      const h1Text = stripTags(h1Match[1]);
      const list = h1Set.get(h1Text) || [];
      list.push(rel);
      h1Set.set(h1Text, list);
    }
  }

  for (const [h1, pages] of h1Set.entries()) {
    if (pages.length > 1) {
      issues.push(`[Duplicate H1] "${h1}" shared by: ${pages.join(", ")}`);
    }
  }

  return {
    validatedPages: files.length,
    airportsCount: airports.length,
    issues
  };
}

if (process.argv[1]?.endsWith("validate-content.ts")) {
  const res = runContentValidation();
  console.log(
    `Content Validation checked ${res.validatedPages} pages and ${res.airportsCount} airport entries.`
  );
  if (res.issues.length > 0) {
    console.error("Content Validation FAILED:\n" + res.issues.join("\n"));
    process.exit(1);
  }
  console.log("Content Validation PASSED (0 issues).");
}
