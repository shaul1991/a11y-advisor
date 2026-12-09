# Changelog

All notable changes to `a11y-advisor` will be documented in this file.

## [0.3.0] - 2026-12-09

### Added — Enterprise-Grade Features, 100% Free (MIT)
- **VPAT 2.5 (ACR) Draft Generator (`--vpat` + MCP `generate_vpat`):** Automated WCAG 2.2 / EN 301 549 (EAA) / Revised Section 508 conformance table Markdown export.
- **Korean WA Pre-Certification Checklist (`--kwcag-report`):** Print-ready KWCAG 2.2 compliance checklist HTML with automated verdicts + manual audit items.
- **Excel-Ready CSV Export (`--csv`) & White-Label Reports (`--brand`, `--product`, `--vendor`):** UTF-8 BOM CSV and custom-branded agency/client reports.
- **Before/After Regression Compare (`a11y-advisor compare`, `--baseline`, MCP `compare_audits`) & PR Comment (`--pr-comment`):** Tracks score deltas, new regressions, and resolved violations.
- **Reusable GitHub Action (`action.yml`) & Free Scheduled Monitoring Template (`examples/workflows/a11y-monitor.yml`) + Slack/Discord Webhook (`--webhook`):** Zero-cost continuous accessibility monitoring & PR comments on GitHub Actions.
- **Authenticated Page Audits (`--header`, `--cookie`, `--storage-state`):** Audit logged-in dashboards/checkout flows locally without sending credentials to third-party SaaS (credentials automatically stripped on cross-origin redirects).

## [0.2.0] - 2026-12-09

### Added
- **Live Web Checklist + Cloudflare Worker API (`web/worker.mjs`):** Instant zero-install URL accessibility audit (`/api/audit`) and interactive 5-language checklist UI deployed to Cloudflare Workers & GitHub Pages.
- **Multi-Page Site Crawler (`--crawl --max-pages N`) & MCP `crawl_site` tool:** Aggregates site-wide average accessibility score and ranks repeated cross-page violations.
- **Optional Live Browser Audit (`--browser`):** Runs shared live-DOM contrast (4.5:1 / 3:1) and WCAG 2.2 target-size (24×24px) checks via local Playwright when installed, while keeping zero runtime dependencies by default.
- **5-Language Support (`en`, `ko`, `ja`, `zh`, `es`):** Full localization for rule titles, fixes, AI consulting prompts, manual checklists, and Web UI.
- **4 Additional Accessibility Rules (26 total):** `dialog-accessible`, `form-error-describedby`, `aria-valid-role`, `meta-refresh-redirect`.
- **Chrome Extension Icons (`16/48/128px PNG`):** Official icons wired into `extension/manifest.json`.
- **Ecosystem Integrations:** `.claude-plugin/` marketplace manifests and automated official **MCP Registry** publishing in `release.yml`.

## [0.1.0] - 2026-12-09

### Added
- Zero-dependency deterministic HTML accessibility audit engine covering 19 structural rules (`html-has-lang`, `document-title`, `meta-viewport-zoom`, `img-alt`, `img-alt-suspicious`, `form-label`, `button-name`, `link-name`, `link-ambiguous`, `landmark-main`, `skip-link`, `heading-h1`, `heading-order`, `tabindex-positive`, `aria-hidden-focus`, `duplicate-id`, `iframe-title`, `table-headers`, `media-autoplay`).
- Compliance mapping across **WCAG 2.2 (AA)**, **KWCAG 2.2**, **EAA (EN 301 549)**, **US ADA**, and **JIS X 8341-3** with EN/KO localization.
- Zero-key **AI Consulting Prompt** generator & standalone offline HTML consulting report including the manual-only verification checklist (~60% beyond automation).
- CLI (`a11y-advisor check`, `standards`, `mcp`) with CI gate flags (`--min-score`, `--fail-on`) and SSRF-safe public URL fetcher.
- Local stdio **MCP server** (`audit_url`, `audit_html`, `get_standard_mapping`).
- **Chrome Extension (MV3)** for live rendered DOM auditing including computed **color contrast (WCAG 2.2 SC 1.4.3)**, **target size (WCAG 2.2 SC 2.5.8)**, on-page element highlighting, and 1-click AI consulting prompt copy.
- Bilingual landing page (`docs/index.html`) ready for GitHub Pages.
