# Changelog

All notable changes to `a11y-advisor` will be documented in this file.

## [0.1.0] - 2026-12-09

### Added
- Zero-dependency deterministic HTML accessibility audit engine covering 19 structural rules (`html-has-lang`, `document-title`, `meta-viewport-zoom`, `img-alt`, `img-alt-suspicious`, `form-label`, `button-name`, `link-name`, `link-ambiguous`, `landmark-main`, `skip-link`, `heading-h1`, `heading-order`, `tabindex-positive`, `aria-hidden-focus`, `duplicate-id`, `iframe-title`, `table-headers`, `media-autoplay`).
- Compliance mapping across **WCAG 2.2 (AA)**, **KWCAG 2.2**, **EAA (EN 301 549)**, **US ADA**, and **JIS X 8341-3** with EN/KO localization.
- Zero-key **AI Consulting Prompt** generator & standalone offline HTML consulting report including the manual-only verification checklist (~60% beyond automation).
- CLI (`a11y-advisor check`, `standards`, `mcp`) with CI gate flags (`--min-score`, `--fail-on`) and SSRF-safe public URL fetcher.
- Local stdio **MCP server** (`audit_url`, `audit_html`, `get_standard_mapping`).
- **Chrome Extension (MV3)** for live rendered DOM auditing including computed **color contrast (WCAG 2.2 SC 1.4.3)**, **target size (WCAG 2.2 SC 2.5.8)**, on-page element highlighting, and 1-click AI consulting prompt copy.
- Bilingual landing page (`docs/index.html`) ready for GitHub Pages.
