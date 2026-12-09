# a11y-advisor

> **Free, zero-key Web Accessibility (a11y) audit CLI, local stdio MCP server, and live-DOM Chrome Extension — with AI consulting prompts mapped to WCAG 2.2, KWCAG 2.2, EAA, US ADA, and JIS X 8341-3.**

[한국어 문서 (README.ko.md)](./README.ko.md) · [Sister Project: search-visibility](https://search-visibility.js.org/)

---

## Why `a11y-advisor`?

Automated scanners (`axe-core`, Lighthouse) catch ~30–40% of accessibility issues and output raw JSON/selectors. **`a11y-advisor`** bridges deterministic auditing with **zero-key AI consulting**:

- **5 Compliance Standards Mapped:** Every violation maps to **WCAG 2.2 (AA)**, **KWCAG 2.2 (Korea)**, **EAA / EN 301 549 (EU)**, **US ADA litigation risk**, and **JIS X 8341-3 (Japan)**.
- **Zero API Keys Required:** Runs 100% locally with zero runtime dependencies. Generates structured **AI consulting prompts** (with Before/After remediation guidance, owner-role breakdown, and the remaining ~60% manual verification checklist) ready to paste into **Claude Code, Codex, Cursor, or ChatGPT**.
- **Live DOM Chrome Extension (MV3):** Measures real **computed color contrast (4.5:1 / 3:1)**, **WCAG 2.2 SC 2.5.8 touch target size (24×24px)**, and **highlights violating elements** directly on the page.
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
- `get_standard_mapping`: Query rule mappings across `wcag`, `kwcag`, `eaa`, `ada`, and `jis`.

### 3. Chrome Extension (MV3)

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `extension/` directory.
3. Click the `a11y-advisor` toolbar icon on any page to inspect live DOM contrast, target size, highlight failing nodes, and copy the AI consulting prompt.

---

## Sister Project

Need technical SEO, AI search (GEO), `robots.txt` crawler audit, and `llms.txt` checks?
Check out **[search-visibility](https://github.com/shaul1991/search-visibility)** (`https://search-visibility.js.org/`).

## License

MIT
