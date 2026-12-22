# a11y-advisor

<<<<<<< HEAD
> **Free, zero-key Web Accessibility (a11y) audit CLI, local stdio MCP server, and live-DOM Chrome Extension — with AI consulting prompts mapped to WCAG 2.2, KWCAG 2.2, EAA, US ADA, and JIS X 8341-3.**
=======
> **Free, zero-key Web Accessibility (a11y) audit CLI, local stdio MCP server, and live-DOM Chrome and Firefox extensions — with AI consulting prompts mapped to WCAG 2.2, KWCAG 2.2, EAA, US ADA, and JIS X 8341-3.**
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

[한국어 문서 (README.ko.md)](./README.ko.md) · [Sister Project: search-visibility](https://search-visibility.js.org/)

---

## Why `a11y-advisor`?

Use this public beta to find accessibility issues during development. The score summarizes the automated checks run on the submitted content. A reviewer determines conformance after keyboard, screen reader and other manual checks.

- **5 Compliance Standards Mapped:** Every violation maps to **WCAG 2.2 (AA)**, **KWCAG 2.2 (Korea)**, **EAA / EN 301 549 (EU)**, **US ADA litigation risk**, and **JIS X 8341-3 (Japan)**.
- **Zero API Keys Required:** Runs 100% locally with zero runtime dependencies. Generates structured **AI consulting prompts** (with Before/After remediation guidance, owner-role breakdown, and a manual verification checklist) ready to paste into **Claude Code, Codex, Cursor, or ChatGPT**.
<<<<<<< HEAD
- **Live DOM Chrome Extension (MV3):** Measures real **computed color contrast (4.5:1 / 3:1)**, **WCAG 2.2 SC 2.5.8 touch target size (24×24px)**, and **highlights violating elements** directly on the page.
=======
- **Live DOM browser extensions (MV3):** Available for Chrome and Firefox. They measure real **computed color contrast (4.5:1 / 3:1)**, **WCAG 2.2 SC 2.5.8 touch target size (24×24px)**, and **highlight violating elements** directly on the page.
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
- **Built-in Local MCP Server:** Plug `a11y-advisor mcp` into Claude Code, Codex, or Cursor so your coding agent can audit URLs/HTML and patch accessibility bugs directly in your workspace.

---

## Quick Start

### 1. CLI

```bash
# Audit a live URL or local HTML file
npx a11y-advisor check https://example.com

# Korean output focused on KWCAG 2.2 + copy-ready AI consulting prompt
npx a11y-advisor check https://example.com --lang ko --standard kwcag --prompt

# Generate a standalone offline HTML consulting report
npx a11y-advisor check https://example.com --html a11y-report.html

# CI/CD Quality Gate
npx a11y-advisor check ./dist/index.html --min-score 80 --fail-on critical
```

The CI gate applies to single-page and crawl audits. With `--crawl`, the minimum score uses the site average and the severity threshold applies to every audited page. Exit code `1` indicates a failed threshold, a failed page or zero pages audited. Invalid gate options exit with `2`. Crawl JSON includes the available results and errors.

To check rendered pages, install the CLI and optional browser dependency in the same project:

```bash
npm install --save-dev a11y-advisor playwright
npx playwright install chromium
npx a11y-advisor check https://example.com --browser --json
```

#### Audit a mobile menu before and after opening it

From the project where you installed the CLI, pass the page URL and a CSS selector for the menu trigger. Use `--menu-visible` to identify the panel or a menu item that must appear. Each selector must match one element.

```bash
npx a11y-advisor check https://www.w3.org/WAI/fundamentals/accessibility-intro/ \
  --browser --mobile --open-menu '#openmenu' --menu-visible 'nav.mainnav' \
  --html mobile-menu.html --json > mobile-menu.json
```

`--mobile` uses Chromium's Pixel 7 viewport and touch emulation. You can omit `--menu-visible` when the trigger's `aria-controls` identifies one panel. For asynchronously populated menus, select an item that signals the content is ready. An unconfirmed menu state fails the command.

The JSON includes the entry snapshot in `initialAudit`. Top-level `findings` and `summary` describe the **whole page** with the menu open. The HTML report also includes an expandable entry snapshot. CI thresholds apply to the open state. To audit only the initial mobile page, use `--browser --mobile`.

Use `--vpat <file.md>` or `--kwcag-report <file.html>` to collect review evidence. Each row identifies recorded checks, findings and missing evidence; a reviewer assigns the conformance level.

### 2. Local Stdio MCP Server

Add to Claude Desktop / Claude Code / Cursor / Codex MCP config:

```json
{
  "mcpServers": {
    "a11y-advisor": {
      "command": "npx",
      "args": ["-y", "a11y-advisor", "mcp"]
    }
  }
}
```

Available MCP tools:
- `audit_url`: Fetch a public URL (with SSRF protection) and return structured findings + AI consulting prompt.
- `audit_html`: Audit raw HTML or component markup locally without network access.
- `crawl_site`: Audit multiple same-origin pages.
- `generate_vpat`: Generate a worksheet for manual conformance review.
- `compare_audits`: Compare two audit results.
- `get_standard_mapping`: Query rule mappings across `wcag`, `kwcag`, `eaa`, `ada`, and `jis`.

<<<<<<< HEAD
### 3. Chrome Extension (MV3)

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `extension/` directory.
3. Click the `a11y-advisor` toolbar icon on any page to inspect live DOM contrast, target size, highlight failing nodes, and copy the AI consulting prompt.
=======
### 3. Browser Extensions (MV3)

Both browser builds are available from the [latest GitHub release](https://github.com/shaul1991/a11y-advisor/releases/latest).

#### Chrome

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `extensions/chrome/` directory, or download `a11y-advisor-chrome-extension.zip` from the latest release and extract it first.
3. Click the `a11y-advisor` toolbar icon on any page to inspect live DOM contrast and target size, highlight failing nodes, and copy the AI consulting prompt.

#### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `manifest.json` from the `extensions/firefox/` directory, or extract `a11y-advisor-firefox-extension.zip` from the latest release and select its `manifest.json`.
3. Click the `a11y-advisor` toolbar icon on any page to inspect live DOM contrast and target size, highlight failing nodes, and copy the audit report.
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

---

## Sister Project

Need technical SEO, AI search (GEO), `robots.txt` crawler audit, and `llms.txt` checks?
Check out **[search-visibility](https://github.com/shaul1991/search-visibility)** (`https://search-visibility.js.org/`).

## License

MIT
