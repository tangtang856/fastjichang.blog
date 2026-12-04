import fs from "node:fs";
import path from "node:path";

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

export function runLinkCheck() {
  if (!fs.existsSync(DIST)) {
    throw new Error("dist/ does not exist. Run npm run build first.");
  }

  const files = walkHtml(DIST);
  const issues: string[] = [];
  const incomingCount = new Map<string, number>();
  for (const f of files) incomingCount.set(f, 0);

  for (const rel of files) {
    const fullPath = path.join(DIST, rel);
    const dirPath = path.dirname(fullPath);
    const html = fs.readFileSync(fullPath, "utf8");

    // Check href and src attributes (excluding canonical/og external metadata tags)
    const attrRegex = /<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/gi;
    let m;
    while ((m = attrRegex.exec(html)) !== null) {
      const fullTag = m[0];
      const rawRef = m[1].trim();
      if (/rel="canonical"/i.test(fullTag)) continue;
      if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(rawRef)) continue;

      // Strict relative path rule: NO leading slash "/"
      if (rawRef.startsWith("/")) {
        issues.push(`[Root-Absolute Path Forbidden] ${rel} -> ${rawRef}`);
        continue;
      }

      if (rawRef.startsWith("#")) {
        const targetId = rawRef.slice(1);
        if (targetId && !new RegExp(`id=["']${targetId}["']`).test(html)) {
          issues.push(`[Broken Anchor] ${rel} -> ${rawRef}`);
        }
        continue;
      }

      const [refFile, hashPart] = rawRef.split("#");
      const targetFull = path.resolve(dirPath, refFile);
      if (!fs.existsSync(targetFull)) {
        issues.push(`[Broken Internal Link] ${rel} -> ${rawRef}`);
        continue;
      }

      const targetRel = path.relative(DIST, targetFull).replace(/\\/g, "/");
      if (targetRel.endsWith(".html") && targetRel !== rel) {
        incomingCount.set(targetRel, (incomingCount.get(targetRel) || 0) + 1);
      }

      if (hashPart && targetRel.endsWith(".html")) {
        const targetHtml = fs.readFileSync(targetFull, "utf8");
        if (!new RegExp(`id=["']${hashPart}["']`).test(targetHtml)) {
          issues.push(`[Broken Cross-Page Anchor] ${rel} -> ${rawRef}`);
        }
      }
    }
  }

  const orphans: string[] = [];
  for (const [page, count] of incomingCount.entries()) {
    if (page === "index.html" || page === "404.html") continue;
    if (count === 0) {
      orphans.push(page);
      issues.push(`[Orphan Page] ${page} has 0 incoming internal links`);
    }
  }

  return {
    checkedPages: files.length,
    orphans,
    issues
  };
}

if (process.argv[1]?.endsWith("check-links.ts")) {
  const res = runLinkCheck();
  console.log(`Link Check scanned ${res.checkedPages} pages.`);
  if (res.issues.length > 0) {
    console.error("Link Check FAILED:\n" + res.issues.join("\n"));
    process.exit(1);
  }
  console.log("Link Check PASSED (0 broken links, 0 root-absolute paths, 0 orphan pages).");
}
