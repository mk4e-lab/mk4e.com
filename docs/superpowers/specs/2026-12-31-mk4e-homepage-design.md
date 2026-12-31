# mk4e.com 首页设计（Spec）

日期：2026-12-31
状态：已确认

## 目标

mk4e（Make, for everyone）计划的第一步：一个极简的网站首页，页面正中只展示口号，并用不同语言轮播。

成功标准：

- 打开 `https://mk4e.com` 立刻看到一句居中的口号，无导航、无页脚、无多余元素
- 每 3.5 秒淡入淡出切换一种语言，9 种语言循环播放
- 无构建、无依赖、纯静态，可直接托管在 Cloudflare Pages
- 系统偏好 `prefers-reduced-motion: reduce` 时不做淡入淡出，直接切换

## 口号文案

| 语言 | 代码 | 文案 |
|---|---|---|
| 英语 | `en` | Make, for everyone. |
| 简体中文 | `zh-Hans` | 创造，为了每一个人。 |
| 繁体中文 | `zh-Hant` | 創造，為了每一個人。 |
| 日语 | `ja` | つくる、すべての人のために。 |
| 韩语 | `ko` | 만들기, 모두를 위해. |
| 西班牙语 | `es` | Crear, para todos. |
| 法语 | `fr` | Créer, pour tous. |
| 德语 | `de` | Machen, für alle. |
| 俄语 | `ru` | Творить — для каждого. |

不显示语言标签，只显示文案。

## 技术方案

- 目录：站点文件全部放在 `public/`，部署目录即 `public/`
  - `public/index.html`：唯一的页面，`<h1>` 承载口号
  - `public/styles.css`：居中布局、随系统明暗切换配色、淡入淡出过渡
  - `public/main.js`：ES module，持有文案表与轮播逻辑
- 轮播逻辑：`startRotation()` 每 `intervalMs` 加 `is-out` 类 → 等 `fadeMs` 后换文案、更新 `<html lang>`、移除 `is-out` 类；卡片/标签都不引入
- 可测试性：`nextIndex()`、`startRotation()` 以依赖注入方式接收定时器与 DOM，便于在 Node 下用假时钟测试
- 测试：`node --test tests/`（使用 Node 内置测试运行器，零依赖）
- 仓库：GitHub `mk4e-lab/mk4e.com`，`main` 分支
- 部署：Cloudflare（Pages 已并入 Workers，静态资源目录 `public/`），自定义域 `mk4e.com` 与 `www.mk4e.com`；已连 Git 集成，push 到 `main` 由 Workers Builds 自动部署（Deploy command: `npx wrangler deploy`），本地 `npm run deploy` 仅作兜底
- 约定：提交消息与代码注释一律使用英文；Spec/Plan 使用中文

## 非目标

- 暂不做导航、页脚、多页面、CMS、i18n 路由
- 暂不加分析统计、评论、订阅等
- 暂不设置 CI 自动部署（后续可接 GitHub Actions 或 Pages 的 Git 集成）
