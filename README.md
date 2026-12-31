# mk4e.com

**Make, for everyone.** — 极简首页，页面正中只展示口号，并在 9 种语言之间轮播。

## 结构

```
public/            站点根目录（部署目录）
  index.html
  styles.css
  main.js          口号文案表 + 轮播逻辑（ES module）
tests/             Node 内置测试运行器的单元测试
docs/superpowers/specs/  设计文档
```

## 本地开发

```bash
npm run serve        # 用任意静态服务器预览 http://localhost:3000
npm test             # 运行单元测试（零依赖，Node 18+）
```

## 部署

托管在 Cloudflare Pages（项目 `mk4e`，生产分支 `main`，自定义域 `mk4e.com`）。

```bash
wrangler pages deploy public --project-name mk4e --branch main
```

## 设计要点

- 无框架、无依赖、无构建步骤
- 每 3.5 秒切换一次，淡入淡出 600ms；`prefers-reduced-motion: reduce` 时直接切换
- 跟随系统明暗配色
- 切换时同步更新 `<html lang>`
