import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "indexnow.config.json");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const LOG_DIR = path.join(ROOT, ".indexnow-logs");

function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error("Missing indexnow.config.json");
  }
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  if (process.env.INDEXNOW_KEY) {
    cfg.key = process.env.INDEXNOW_KEY.trim();
    cfg.keyLocation = `${cfg.siteUrl}/${cfg.key}.txt`;
  }
  return cfg;
}

function verifyKeyFile(cfg) {
  const keyFile = path.join(ROOT, `${cfg.key}.txt`);
  if (!fs.existsSync(keyFile)) {
    throw new Error(`Key verification failed: ${cfg.key}.txt not found in project root.`);
  }
  const content = fs.readFileSync(keyFile, "utf8").trim();
  if (content !== cfg.key) {
    throw new Error(`Key verification failed: ${cfg.key}.txt content does not match configured key.`);
  }
  return keyFile;
}

function parseSitemapUrls() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error("sitemap.xml not found. Run npm run build first.");
  }
  const xml = fs.readFileSync(SITEMAP_PATH, "utf8");
  const urls = [];
  const regex = /<loc>([^<]+)<\/loc>/g;
  let m;
  while ((m = regex.exec(xml)) !== null) {
    urls.push(m[1].trim());
  }
  return urls;
}

function urlToLocalHtmlPath(siteUrl, url) {
  const rel = url.replace(siteUrl, "").replace(/^\//, "");
  if (!rel) return path.join(ROOT, "index.html");
  return path.join(ROOT, rel.replace(/\/$/, ""), "index.html");
}

function sha256File(filePath) {
  if (!fs.existsSync(filePath)) return "";
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function loadManifest(manifestPath) {
  const full = path.join(ROOT, manifestPath);
  if (!fs.existsSync(full)) return {};
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function saveManifest(manifestPath, data) {
  fs.writeFileSync(path.join(ROOT, manifestPath), JSON.stringify(data, null, 2), "utf8");
}

function parseArgs(argv) {
  const args = {
    url: "",
    urls: [],
    changed: false,
    dryRun: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url" && argv[i + 1]) {
      args.url = argv[++i];
    } else if (a === "--urls" && argv[i + 1]) {
      args.urls = argv[++i].split(",").map((u) => u.trim()).filter(Boolean);
    } else if (a === "--changed") {
      args.changed = true;
    } else if (a === "--dry-run") {
      args.dryRun = true;
    }
  }
  return args;
}

async function submitWithRetry(cfg, urlList) {
  const payload = {
    host: cfg.host,
    key: cfg.key,
    keyLocation: cfg.keyLocation,
    urlList
  };

  let lastErr = null;
  for (let attempt = 1; attempt <= (cfg.maxRetries || 3); attempt++) {
    try {
      const res = await fetch(cfg.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const text = await res.text();
      const logEntry = {
        timestamp: new Date().toISOString(),
        attempt,
        status: res.status,
        ok: res.ok,
        submittedCount: urlList.length,
        urlList,
        responseBody: text
      };

      fs.mkdirSync(LOG_DIR, { recursive: true });
      const logFile = path.join(LOG_DIR, `indexnow-${Date.now()}.json`);
      fs.writeFileSync(logFile, JSON.stringify(logEntry, null, 2), "utf8");

      if (res.status === 200 || res.status === 202) {
        console.log(
          `IndexNow accepted (${res.status}) for ${urlList.length} URL(s). Log: ${logFile}\nNote: HTTP ${res.status} confirms IndexNow received the notification only; actual Bing indexing must be checked in Bing Webmaster Tools.`
        );
        return true;
      }

      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        console.error(`IndexNow client error (${res.status}): ${text}. Log: ${logFile}`);
        return false;
      }

      lastErr = new Error(`HTTP ${res.status}: ${text}`);
    } catch (err) {
      lastErr = err;
    }

    const waitMs = (cfg.retryDelayMs || 1500) * attempt;
    console.warn(`Attempt ${attempt} failed (${lastErr.message}). Retrying in ${waitMs}ms...`);
    await new Promise((r) => setTimeout(r, waitMs));
  }

  throw new Error(`IndexNow submission failed after retries: ${lastErr?.message}`);
}

async function main() {
  const cfg = loadConfig();
  const keyFile = verifyKeyFile(cfg);
  console.log(`Verified IndexNow key file: ${path.basename(keyFile)}`);

  const args = parseArgs(process.argv.slice(2));
  let targetUrls = [];

  if (args.url) {
    targetUrls = [args.url];
  } else if (args.urls.length > 0) {
    targetUrls = args.urls;
  } else if (args.changed) {
    const manifest = loadManifest(cfg.manifestPath || ".indexnow-manifest.json");
    const sitemapUrls = parseSitemapUrls();
    const nextHashes = { ...manifest };

    for (const u of sitemapUrls) {
      const localHtml = urlToLocalHtmlPath(cfg.siteUrl, u);
      const hash = sha256File(localHtml);
      if (hash && manifest[u] !== hash) {
        targetUrls.push(u);
        nextHashes[u] = hash;
      }
    }

    if (targetUrls.length === 0) {
      console.log("No new or modified URLs detected since last IndexNow manifest.");
      return;
    }

    if (args.dryRun) {
      console.log("[DRY RUN] Changed/new URLs queued for IndexNow:", targetUrls);
      return;
    }

    const ok = await submitWithRetry(cfg, targetUrls);
    if (ok) {
      saveManifest(cfg.manifestPath || ".indexnow-manifest.json", nextHashes);
    }
    return;
  } else {
    console.log(
      `Usage:\n  npm run indexnow -- --url ${cfg.siteUrl}/...\n  npm run indexnow -- --urls ${cfg.siteUrl}/a/,${cfg.siteUrl}/b/\n  npm run indexnow -- --changed [--dry-run]\nNote: Blind full-site submission on every build is disabled by design.`
    );
    return;
  }

  if (args.dryRun) {
    console.log("[DRY RUN] Target URLs:", targetUrls);
    return;
  }

  await submitWithRetry(cfg, targetUrls);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
