# a11y-advisor

<<<<<<< HEAD
> **CLI gratuito y sin claves API de auditoría de accesibilidad web (a11y), servidor MCP local y extensión de Chrome — mapeado a WCAG 2.2, EAA (EN 301 549), ADA, KWCAG 2.2 y JIS X 8341-3 con prompts de consultoría IA**
=======
> **CLI gratuito y sin claves API de auditoría de accesibilidad web (a11y), servidor MCP local y extensiones de Chrome y Firefox — mapeado a WCAG 2.2, EAA (EN 301 549), ADA, KWCAG 2.2 y JIS X 8341-3 con prompts de consultoría IA**
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

[English](./README.md) · [한국어](./README.ko.md) · [日本語](./README.ja.md) · [中文](./README.zh.md) · [Checklist en vivo](https://shaul1991.github.io/a11y-advisor/)

## Características clave
- **5 estándares globales y locales:** Cada regla (26 en total) se mapea a **WCAG 2.2 (AA)**, **EAA (EN 301 549)**, **ADA (EE. UU.)**, **KWCAG 2.2** y **JIS X 8341-3**.
- **Consultoría IA sin claves API:** Genera prompts estructurados con parches Before/After, plan por roles y lista manual listos para Claude Code, Codex o Cursor.
<<<<<<< HEAD
- **Rastreo multipágina + Extensión Chrome (MV3):** `--crawl` audita todo el sitio y la extensión mide contraste real (4.5:1 / 3:1) y tamaño de objetivo táctil (24×24px).
=======
- **Rastreo multipágina + extensiones de navegador (MV3):** `--crawl` audita todo el sitio y las extensiones de Chrome y Firefox miden contraste real (4.5:1 / 3:1) y tamaño de objetivo táctil (24×24px).
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)

## Inicio rápido
```bash
npx a11y-advisor check https://example.com --lang es --standard eaa --prompt
npx a11y-advisor check https://example.com --crawl --max-pages 15
npx a11y-advisor mcp
```

## Proyecto hermano
Para SEO técnico, búsqueda IA (GEO), `robots.txt` y `llms.txt`, visita **[search-visibility](https://search-visibility.js.org/)**.

## Licencia
MIT
