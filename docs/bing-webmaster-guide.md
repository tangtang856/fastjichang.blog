# Bing Webmaster Tools 操作与验证指南（FastJichang.blog）

本指南说明如何在网站正式上线后，完成 Bing 站长平台接入、Sitemap 提交、IndexNow 验证与日常抓取监控。

> **重要提醒**：以下涉及账号登录、DNS 授权与后台点击操作的步骤，无法由本地脚本自动代劳，**必须由站点管理员人工登录 [Bing Webmaster Tools](https://www.bing.com/webmasters) 完成**。

---

## 1. 网站验证（Site Verification）

1. 使用 Microsoft / Google / GitHub 账号登录 **Bing Webmaster Tools**。
2. 点击 **Add a site（添加站点）**，输入正式域名：
   - `https://fastjichang.blog`
3. 推荐使用以下两种验证方式之一：
   - **DNS CNAME / TXT 验证（推荐）**：在 Cloudflare DNS 管理面板按 Bing 提示添加对应 `CNAME` 或 `TXT` 记录，等待几分钟后点击 Verify。
   - **HTML Meta 标签 / 文件验证**：将 Bing 提供的 `BingSiteAuth.xml` 放入仓库根目录并重新运行 `npm run build` 发布。

---

## 2. Sitemap 提交

1. 进入左侧菜单 **Sitemaps（站点地图）** → 点击 **Submit sitemap**。
2. 提交主索引地址：
   - `https://fastjichang.blog/sitemap-index.xml`
3. 确认状态显示为 **Success**，且解析出的正式 URL 数量与本地构建报告一致（不含 `404.html` 或 `noindex` 页面）。

---

## 3. IndexNow 验证与增量提交规范

1. 确认线上已能直接访问密钥验证文件：
   - `https://fastjichang.blog/8f3c9d1e4a7b2056c8d3e9f1a4b7c205.txt`（返回纯文本 `8f3c9d1e4a7b2056c8d3e9f1a4b7c205`）。
2. 在线发布新文章或更新价格数据后，在本地执行：
   ```bash
   # 先预览将提交的新增/变更 URL
   npm run indexnow -- --changed --dry-run

   # 正式提交变更页面
   npm run indexnow -- --changed
   ```
3. 提交单个重点页面：
   ```bash
   npm run indexnow -- --url https://fastjichang.blog/ranking/value/
   ```
4. **注意**：禁止每次无改动构建都全量提交所有 URL；收到 HTTP `200` / `202` 仅表示 IndexNow 接口已受理通知，**不代表 Bing 已经完成抓取或收录**。

---

## 4. URL Inspection（URL 检查）

- 在左侧 **URL Inspection** 输入重点落地页（如首页、`https://fastjichang.blog/ranking/value/`、`https://fastjichang.blog/compare/`）。
- 检查 **Live URL** 返回状态是否为 `200 OK`，确认 Canonical 指向 `https://fastjichang.blog/...` 无误。
- 如刚发布重大修订，可点击 **Request Indexing**（受每日配额限制）。

---

## 5. Search Performance（搜索表现）

- 定期查看 **Search Performance** 中的展示量（Impressions）、点击量（Clicks）与平均排名，重点观察核心主攻词：
  - `机场推荐`、`机场节点`、`性价比机场`、`梯子推荐`、`vpn`、`vpn机场`、`vpn节点`、`vpn推荐`
- 若发现高展示低点击页面，优先优化对应页面的 `Title` 与 `Meta Description` 贴合度，不要机械堆砌关键词。

---

## 6. Index Coverage（索引覆盖率）与 Crawl Issues（抓取问题）

- 每周检查 **Site Explorer / Index Coverage**：
  - 确认无大量 `Excluded by noindex` 误伤正式页面。
  - 确认没有出现 `Duplicate without user-selected canonical`（重复页面无规范链接）。
- 检查 **Crawl Control & Crawl Issues**：
  - 排查是否有 `4xx/5xx` 死链、`robots.txt` 误拦截 CSS/JS 资源，或重定向链条过长的问题。
