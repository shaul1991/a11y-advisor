# a11y-advisor

<<<<<<< HEAD
> **免 API 密钥的免费 Web 无障碍 (a11y) 审计 CLI · 本地 MCP 服务器 · 实时 DOM Chrome 扩展 — 自动映射 WCAG 2.2 · KWCAG 2.2 · EAA · ADA · JIS X 8341-3 并生成 AI 咨询修复提示词**
=======
> **免 API 密钥的免费 Web 无障碍 (a11y) 审计 CLI · 本地 MCP 服务器 · 实时 DOM Chrome 与 Firefox 扩展 — 自动映射 WCAG 2.2 · KWCAG 2.2 · EAA · ADA · JIS X 8341-3 并生成 AI 咨询修复提示词**
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

[English](./README.md) · [한국어](./README.ko.md) · [日本語](./README.ja.md) · [Español](./README.es.md) · [在线实时检测](https://shaul1991.github.io/a11y-advisor/)

## 核心亮点
- **五大合规标准映射：** 26 项规则全面映射 **WCAG 2.2 (AA)**、**KWCAG 2.2**、**欧洲 EAA (EN 301 549)**、**美国 ADA** 与 **日本 JIS X 8341-3**。
- **免密钥 AI 咨询工作流：** 零外部运行依赖，一键生成适用于 Claude Code / Codex / Cursor 的 Before/After 修复提示词与手工验证清单。
<<<<<<< HEAD
- **整站爬取 + Chrome 扩展实测：** 支持 `--crawl` 多页聚合分析与 MV3 Chrome 扩展实时测量计算颜色对比度（4.5:1 / 3:1）及 24×24px 触控目标尺寸。
=======
- **整站爬取 + 浏览器扩展实测：** 支持 `--crawl` 多页聚合分析与 MV3 Chrome / Firefox 扩展实时测量计算颜色对比度（4.5:1 / 3:1）及 24×24px 触控目标尺寸。
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

## 快速开始
```bash
# 检测 URL 并输出中文 AI 咨询提示词
npx a11y-advisor check https://example.com --lang zh --standard wcag --prompt

# 整站多页面无障碍巡检
npx a11y-advisor check https://example.com --crawl --max-pages 15

# 启动本地 stdio MCP 服务器
npx a11y-advisor mcp
```

## 姊妹项目
如需技术 SEO、AI 搜索 (GEO)、`robots.txt` 与 `llms.txt` 审计，请访问 **[search-visibility](https://search-visibility.js.org/)**。

## 许可证
MIT
