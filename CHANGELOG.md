# Changelog

All notable changes to `a11y-advisor` will be documented in this file.

## [0.3.3] - 2026-12-09

- Browser audits can emulate a mobile device, open a specified menu, and record the rendered page before and after the interaction.

## [0.3.2] - 2026-12-09

- Fixed accessible-name and form-label checks, duplicate-ID detection, and browser target spacing. The extension uses the CLI's standard mappings and renders finding details as text.
- VPAT and KWCAG worksheets record automated evidence and leave conformance decisions to reviewers.
- Crawl CI gates now fail on matching findings, failed pages or an empty audit. Action inputs are passed as literal arguments.
- Included the browser evaluator in the npm archive. CI installs the packed CLI in an empty project and exercises static, MCP and Chromium modes. Runtime and distribution metadata use the same version.

## [0.3.1] - 2026-12-09

### Fixed (Standards Accuracy Audit)
- **KWCAG 2.2 (KS X OT0003) exact 33-item alignment:** Fixed misnumbered mappings (`4.1.2` removed → `4.2.1 웹 애플리케이션 접근성 준수`; `2.4.4 링크` → `2.4.3 적절한 링크 텍스트`; `1.3.1 정보와 관계` → `1.3.2 콘텐츠의 선형구조`; `1.4.4 텍스트 크기 조정` → `WCAG 1.4.4 준용 권장`). Updated `--kwcag-report` to render all **33 official KWCAG 2.2 criteria** (`KWCAG_22_ITEMS`) distinguishing automated checks from mandatory manual evaluations.
- **ITI VPAT® 2.5 format compliance:** Restructured `--vpat` into official ITI VPAT 2.5 sections (Product Info, Applicable Standards, official 5 Terms definitions, Level A / Level AA 3-column `Criteria | Conformance Level | Remarks and Explanations` tables) and stopped using `Not Evaluated` on Level A/AA rows (ITI restricts `Not Evaluated` strictly to Level AAA).
- **JIS X 8341-3:2016 & EN 301 549 version accuracy:** Marked WCAG 2.2 SC `2.5.8 Target Size (Minimum)` accurately as not present in JIS X 8341-3:2016 (WCAG 2.0 equivalent) and tied to EN 301 549 V4.1.1 (not V3.2.1).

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
<<<<<<< HEAD
- **Chrome Extension Icons (`16/48/128px PNG`):** Official icons wired into `extension/manifest.json`.
=======
- **Chrome Extension Icons (`16/48/128px PNG`):** Official icons wired into `extensions/chrome/manifest.json`.
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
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
