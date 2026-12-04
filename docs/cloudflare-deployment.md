# Cloudflare Pages 与 GitHub 部署指南（FastJichang.blog）

本项目采用纯静态 HTML + 原生 CSS + 轻量原生 JS 架构，**零重型前端框架依赖**。`npm run build` 会自动同步 `src/data/airports.ts` 数据、生成 `sitemap.xml` / `sitemap-index.xml`，并将全部公开静态资源输出到 `dist/` 目录。

---

## 1. 本地预览（无需任何服务器）

- 由于全站 CSS、JS、图标与站内页面链接均采用标准相对路径（`css/style.css`、`../css/style.css`、`recommend/budget/index.html` 等），您可以直接在文件管理器中**双击根目录的 `index.html` 或 `dist/index.html`**（`file://` 协议）完成本地离线浏览、文章跳转与横向对比测试。

---

## 2. GitHub 仓库关联

目标远程仓库：
- `https://github.com/tangtang856/fastjichang.blog`

日常更新提交流程：
```bash
npm run qa
git add .
git commit -m "chore: update content and rebuild dist"
git push -u origin main
```

---

## 3. Cloudflare Pages 部署配置

1. 登录 **Cloudflare Dashboard** → 进入 **Workers & Pages** → 点击 **Create** → 选择 **Pages** → **Connect to Git**。
2. 选择仓库：`tangtang856/fastjichang.blog`，生产分支设为 `main`。
3. 填写构建配置（Build settings）：
   - **Framework preset**: `None`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. 点击 **Save and Deploy**。

---

## 4. 自定义域名与 HTTPS（人工操作项）

1. 部署成功后进入 Cloudflare Pages 项目的 **Custom domains** 标签页。
2. 点击 **Set up a custom domain**，输入 `fastjichang.blog`（如有需要可同时绑定 `www.fastjichang.blog` 并设置 301 重定向至主域名 `fastjichang.blog`，保持 Canonical 一致）。
3. 在 Cloudflare SSL/TLS 设置中确保加密模式为 **Full (strict)**，开启 **Always Use HTTPS**。
4. 上线后验证以下地址可正常返回 `200 OK`：
   - `https://fastjichang.blog/`
   - `https://fastjichang.blog/robots.txt`
   - `https://fastjichang.blog/sitemap-index.xml`
   - `https://fastjichang.blog/8f3c9d1e4a7b2056c8d3e9f1a4b7c205.txt`
