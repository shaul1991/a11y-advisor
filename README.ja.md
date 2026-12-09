# a11y-advisor

> **APIキー不要・無料の Web アクセシビリティ (a11y) 監査 CLI・ローカル MCP サーバー・リアルタイム DOM Chrome 拡張機能 — WCAG 2.2・JIS X 8341-3・KWCAG 2.2・EAA・米国 ADA マッピングと AI コンサルティングプロンプト生成**

[English](./README.md) · [한국어](./README.ko.md) · [中文](./README.zh.md) · [Español](./README.es.md) · [ライブチェックリスト](https://shaul1991.github.io/a11y-advisor/)

## 主な特徴
- **5大規制・規格マッピング:** 全 26 ルールを **WCAG 2.2 (AA)**・**JIS X 8341-3**・**KWCAG 2.2**・**EAA (EN 301 549)**・**米国 ADA** に自動マッピング。
- **ゼロキー AI コンサルティング:** 外部 LLM API キー不要。Claude Code・Codex・Cursor にそのまま貼れる修正プロンプトと手動チェックリスト（約60%領域）を自動生成。
- **サイト全体クロール & リアルタイム DOM 拡張:** `--crawl` で複数ページを一括診断、Chrome 拡張（MV3）で実際のコントラスト比（4.5:1 / 3:1）と 24×24px タッチターゲットを実測。

## クイックスタート
```bash
# URL 診断 + 日本語 AI コンサルティングプロンプト (JIS X 8341-3)
npx a11y-advisor check https://example.com --lang ja --standard jis --prompt

# 複数ページ一括クロール
npx a11y-advisor check https://example.com --crawl --max-pages 15

# ローカル MCP サーバー起動
npx a11y-advisor mcp
```

## 姉妹プロジェクト
SEO・AI検索 (GEO)・`robots.txt`・`llms.txt` チェックには **[search-visibility](https://search-visibility.js.org/)** をご利用ください。

## ライセンス
MIT
