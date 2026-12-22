import { VERSION } from '../src/core/version.mjs';
import { auditHtml } from '../src/core/html-audit.mjs';
import { generateConsultingPrompt, groupFindingsByRule } from '../src/core/consulting.mjs';
import { normalizeLang, pickText, STANDARDS } from '../src/core/standards.mjs';

const BLOCKED_HOSTS = new Set(['localhost', 'localhost.localdomain', 'metadata.google.internal', 'metadata', 'instance-data']);

function isBlockedHost(hostname) {
  const h = (hostname || '').toLowerCase().replace(/\.$/, '');
  if (!h || BLOCKED_HOSTS.has(h) || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(h)) return true;
  if (h === '::1' || h === '[::1]' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80:')) return true;
  return false;
}

function validateUrl(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw new Error('Invalid URL format. Include https://');
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported.');
  }
  if (isBlockedHost(u.hostname)) {
    throw new Error(`Blocked non-public host: ${u.hostname}`);
  }
  return u.href;
}

async function fetchSafePage(rawUrl, maxRedirects = 4) {
  let current = validateUrl(rawUrl);
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const res = await fetch(current, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'user-agent': `a11y-advisor-web/${VERSION} (+https://github.com/shaul1991/a11y-advisor)`,
        accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8'
      }
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error(`Redirect (${res.status}) without Location header`);
      current = validateUrl(new URL(loc, current).href);
      continue;
    }
    const text = (await res.text()).slice(0, 700_000);
    return { finalUrl: current, status: res.status, html: text };
  }
  throw new Error('Too many redirects');
}

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type'
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

export function renderRobotsTxt(siteOrigin) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap.xml\n`;
}

export function renderSitemapXml(siteOrigin) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteOrigin}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;
}

export function renderLlmsTxt(siteOrigin) {
<<<<<<< HEAD
  return `# a11y-advisor\n\n> Free, zero-key web accessibility (a11y) audit CLI, site crawler, local stdio MCP server, live web checklist, and Chrome Extension mapped to WCAG 2.2 AA, KWCAG 2.2, EAA (EN 301 549), US ADA, and JIS X 8341-3.\n\n## Key Links\n- [Live Accessibility Checklist](${siteOrigin}/): Audit any public URL without installation and copy AI remediation prompts.\n- [GitHub Repository](https://github.com/shaul1991/a11y-advisor): Source code, CLI, MCP server, and MV3 Chrome Extension.\n- [npm Package](https://www.npmjs.com/package/a11y-advisor): Run via \`npx a11y-advisor check <url>\` or \`npx a11y-advisor mcp\`.\n- [Full Reference](${siteOrigin}/llms-full.txt): Complete rule list, CLI flags, and MCP tool schemas.\n- [Sister Project: search-visibility](https://search-visibility.js.org/): Free SEO & AI Search (GEO) visibility toolkit.\n`;
=======
  return `# a11y-advisor\n\n> Free, zero-key web accessibility (a11y) audit CLI, site crawler, local stdio MCP server, live web checklist, and Chrome and Firefox extensions mapped to WCAG 2.2 AA, KWCAG 2.2, EAA (EN 301 549), US ADA, and JIS X 8341-3.\n\n## Key Links\n- [Live Accessibility Checklist](${siteOrigin}/): Audit any public URL without installation and copy AI remediation prompts.\n- [GitHub Repository](https://github.com/shaul1991/a11y-advisor): Source code, CLI, MCP server, and MV3 Chrome and Firefox extensions.\n- [Chrome Extension](https://github.com/shaul1991/a11y-advisor/releases/latest/download/a11y-advisor-chrome-extension.zip): Download the Chrome extension archive.\n- [Firefox Extension](https://github.com/shaul1991/a11y-advisor/releases/latest/download/a11y-advisor-firefox-extension.zip): Download the Firefox extension archive.\n- [npm Package](https://www.npmjs.com/package/a11y-advisor): Run via \`npx a11y-advisor check <url>\` or \`npx a11y-advisor mcp\`.\n- [Full Reference](${siteOrigin}/llms-full.txt): Complete rule list, CLI flags, and MCP tool schemas.\n- [Sister Project: search-visibility](https://search-visibility.js.org/): Free SEO & AI Search (GEO) visibility toolkit.\n`;
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
}

export function renderLlmsFullTxt(siteOrigin) {
  return `${renderLlmsTxt(siteOrigin)}\n## CLI Commands\n- \`npx a11y-advisor check <url-or-file> [--lang en|ko|ja|zh|es] [--standard wcag|kwcag|eaa|ada|jis] [--prompt] [--json] [--html report.html]\`\n- \`npx a11y-advisor check <url> --crawl --max-pages 15\`\n- \`npx a11y-advisor check <url> --browser\` (optional Playwright live DOM contrast & target-size checks)\n- \`npx a11y-advisor mcp\` (local stdio MCP server: \`audit_url\`, \`crawl_site\`, \`audit_html\`, \`get_standard_mapping\`)\n\n## Standards Mapped (26 Rules)\n- WCAG 2.2 (AA)\n- KWCAG 2.2 (South Korea)\n- EAA / EN 301 549 (European Union)\n- US ADA Title II / III\n- JIS X 8341-3:2016 (Japan)\n`;
}

export function renderLandingHtml({ apiBase = '', siteOrigin = 'https://a11y-advisor-web.shaul1991.workers.dev', assetBase = 'https://a11y-advisor.js.org' } = {}) {
  const canonicalUrl = `${siteOrigin.replace(/\/$/, '')}/`;
  const ogImage = `${assetBase.replace(/\/$/, '')}/og-image.png`;
  const iconUrl = `${assetBase.replace(/\/$/, '')}/icon-128.png`;
  const pageTitle = 'a11y-advisor — Free Web Accessibility Audit & AI Consulting (WCAG · KWCAG · EAA · ADA · JIS)';
<<<<<<< HEAD
  const pageDesc = 'Free, zero-key web accessibility audit checklist, CLI, site crawler, local MCP server, and Chrome Extension mapped to WCAG 2.2, KWCAG 2.2, EAA, ADA, and JIS.';
=======
  const pageDesc = 'Free, zero-key web accessibility audit checklist, CLI, site crawler, local MCP server, and Chrome and Firefox extensions mapped to WCAG 2.2, KWCAG 2.2, EAA, ADA, and JIS.';
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'a11y-advisor',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Cross-platform',
    softwareVersion: VERSION,
    url: canonicalUrl,
    image: ogImage,
    description: pageDesc,
    license: 'https://opensource.org/licenses/MIT',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Person', name: 'shaul1991', url: 'https://github.com/shaul1991' }
  });
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${pageTitle}</title>
  <meta name="description" content="${pageDesc}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="icon" type="image/png" href="${iconUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="a11y-advisor" />
  <meta property="og:title" content="${pageTitle}" />
  <meta property="og:description" content="${pageDesc}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${pageTitle}" />
  <meta name="twitter:description" content="${pageDesc}" />
  <meta name="twitter:image" content="${ogImage}" />
  <script type="application/ld+json">${jsonLd}</script>
  <style>
    :root { --bg:#0a0f1f; --panel:#121a34; --text:#eef2ff; --muted:#9fb0d6; --border:#27345f; --accent:#5a78ff; --crit:#ff5d73; --ser:#ff9f43; --mod:#feca57; --min:#48dbfb; --ok:#2ecc71; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.6; }
    .skip { position:absolute; left:-9999px; top:0; z-index:99; background:#fff; color:#0a0f1f; padding:10px 14px; font-weight:700; border-radius:0 0 8px 0; text-decoration:none; }
    .skip:focus { left:12px; top:8px; outline:3px solid #5a78ff; }
    .sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
    header, main, footer { max-width:980px; margin:0 auto; padding:20px; }
    header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; border-bottom:1px solid var(--border); }
    .brand { display:flex; align-items:center; gap:8px; font-weight:800; font-size:18px; }
    .ver { font-size:11px; padding:2px 8px; border-radius:999px; background:#1c2852; color:#c7d6ff; }
    .nav-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
    select, input[type="url"], textarea { background:#080d1b; color:var(--text); border:1px solid var(--border); border-radius:8px; padding:10px 12px; font-size:14px; }
    select:focus-visible, input:focus-visible, button:focus-visible, a:focus-visible { outline:3px solid #8fb0ff; outline-offset:2px; }
    .pill { display:inline-block; font-size:12px; padding:3px 10px; border-radius:999px; background:#1c2852; color:#c7d6ff; margin:0 6px 6px 0; }
    .hero { padding:28px 0 18px; }
    h1 { font-size:clamp(26px,4vw,40px); line-height:1.2; margin:8px 0 12px; }
    .lead { color:var(--muted); max-width:760px; margin:0 0 18px; }
    .audit-form { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
    .audit-form input[type="url"] { flex:1; min-width:240px; }
    .btn { background:var(--accent); color:#fff; border:none; border-radius:8px; padding:10px 16px; font-weight:700; cursor:pointer; font-size:14px; text-decoration:none; display:inline-flex; align-items:center; gap:6px; }
    .btn.sec { background:#1d2a54; }
    .samples { display:flex; gap:8px; flex-wrap:wrap; font-size:13px; color:var(--muted); align-items:center; }
    .samples button { background:#162144; color:#c7d6ff; border:1px solid var(--border); border-radius:999px; padding:4px 10px; cursor:pointer; font-size:12px; }
    .panel { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:18px; margin:18px 0; }
    .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:10px; margin-bottom:16px; }
    .kpi { background:#0c1328; border:1px solid var(--border); border-radius:10px; padding:12px; }
    .kpi .v { font-size:26px; font-weight:800; }
    .kpi .l { font-size:12px; color:var(--muted); }
    .finding { background:#0c1328; border:1px solid var(--border); border-left:4px solid var(--mod); border-radius:8px; padding:12px; margin-bottom:10px; }
    .finding.critical { border-left-color:var(--crit); }
    .finding.serious { border-left-color:var(--ser); }
    .finding.minor { border-left-color:var(--min); }
    .f-head { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:4px; }
    .f-meta { font-size:12px; color:var(--muted); }
    .hidden { display:none; }
    pre { background:#060a14; border:1px solid var(--border); border-radius:10px; padding:14px; overflow:auto; font-size:13px; }
    a { color:#8fb0ff; }
    footer { border-top:1px solid var(--border); color:var(--muted); font-size:13px; display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between; }
  </style>
</head>
<body>
  <a class="skip" href="#main-content">Skip to main content</a>
  <header>
    <div class="brand">a11y-advisor <span class="ver">v${VERSION}</span></div>
    <div class="nav-actions">
      <label class="sr-only" for="langSelect">Language</label>
      <select id="langSelect" aria-label="Language">
        <option value="en">English</option>
        <option value="ko">한국어</option>
        <option value="ja">日本語</option>
        <option value="zh">中文</option>
        <option value="es">Español</option>
      </select>
      <a class="btn sec" href="https://github.com/shaul1991/a11y-advisor/releases/latest/download/a11y-advisor-chrome-extension.zip">Chrome Extension (.zip)</a>
<<<<<<< HEAD
=======
      <a class="btn sec" href="https://github.com/shaul1991/a11y-advisor/releases/latest/download/a11y-advisor-firefox-extension.zip">Firefox Extension (.zip)</a>
>>>>>>> 1d11f98 (Addition: Adding FireFox Extension Version)
      <a class="btn sec" href="https://github.com/shaul1991/a11y-advisor">GitHub</a>
    </div>
  </header>

  <main id="main-content">
    <section class="hero">
      <div>
        <span class="pill">WCAG 2.2 AA</span>
        <span class="pill">KWCAG 2.2</span>
        <span class="pill">EAA (EN 301 549)</span>
        <span class="pill">US ADA</span>
        <span class="pill">JIS X 8341-3</span>
      </div>
      <h1 id="heroTitle">Zero-Key Web Accessibility Audit &amp; AI Consulting</h1>
      <p id="heroSub" class="lead">Enter a public URL to run static accessibility checks with WCAG, KWCAG, EAA, ADA and JIS references and generate a copy-ready AI consulting prompt for Claude, Codex, or Cursor.</p>

      <form id="auditForm" class="audit-form">
        <label class="sr-only" for="urlInput">Public website URL to audit</label>
        <input id="urlInput" type="url" placeholder="https://example.com" required />
        <label class="sr-only" for="stdSelect">Compliance standard</label>
        <select id="stdSelect" aria-label="Compliance standard">
          <option value="wcag">WCAG 2.2 (AA)</option>
          <option value="kwcag">KWCAG 2.2 (KR)</option>
          <option value="eaa">EAA (EU)</option>
          <option value="ada">ADA (US)</option>
          <option value="jis">JIS X 8341-3 (JP)</option>
        </select>
        <button id="runBtn" class="btn" type="submit">Run Accessibility Audit</button>
      </form>
      <div class="samples">
        <span>Try:</span>
        <button type="button" data-url="https://search-visibility.js.org/">search-visibility.js.org</button>
        <button type="button" data-url="https://a11y-advisor.js.org/">a11y-advisor</button>
        <button type="button" data-url="https://example.com/">example.com</button>
      </div>
    </section>

    <section id="statusBox" class="panel hidden" aria-live="polite"></section>

    <section id="resultBox" class="panel hidden" aria-label="Audit Results">
      <div id="kpiGrid" class="kpis"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button id="copyPromptBtn" class="btn" type="button">Copy AI Consulting Prompt</button>
        <span id="copyMsg" style="font-size:13px;color:var(--ok);align-self:center;"></span>
      </div>
      <div id="findingsContainer"></div>
      <h2 style="margin-top:20px;">AI Consulting Prompt</h2>
      <label class="sr-only" for="promptArea">Generated AI consulting prompt</label>
      <textarea id="promptArea" readonly style="width:100%;min-height:220px;font-family:ui-monospace,monospace;font-size:12px;"></textarea>
    </section>

    <section class="panel" aria-label="CLI and MCP">
      <h2>CLI · Site Crawl · Local MCP Server</h2>
      <pre><code># Single URL + AI consulting prompt (EN / KO / JA / ZH / ES)
npx a11y-advisor check https://example.com --lang ko --standard kwcag --prompt

# Multi-page site crawl (up to 50 pages)
npx a11y-advisor check https://example.com --crawl --max-pages 15

# Optional live browser DOM contrast &amp; target-size audit
npx a11y-advisor check https://example.com --browser

# Local stdio MCP server for Claude Code / Codex / Cursor
npx a11y-advisor mcp</code></pre>
    </section>
  </main>

  <footer>
    <span>MIT License · <a href="https://www.npmjs.com/package/a11y-advisor">npm</a> · <a href="https://github.com/shaul1991/a11y-advisor">GitHub</a></span>
    <span>Sister OSS: <a href="https://search-visibility.js.org/">search-visibility (SEO &amp; AI Search)</a></span>
  </footer>

  <script>
    const API_BASE = ${JSON.stringify(apiBase)};
    const UI = {
      en: { title: 'Zero-Key Web Accessibility Audit & AI Consulting', sub: 'Enter any public URL to audit WCAG 2.2 / KWCAG 2.2 / EAA / ADA / JIS rules and generate a copy-ready AI consulting prompt.', run: 'Run Accessibility Audit', loading: 'Auditing URL...', copy: 'Copy AI Consulting Prompt', copied: 'Copied to clipboard!', ok: 'No automated violations found. Check the manual verification list in the AI prompt.' },
      ko: { title: 'API 키 없는 웹 접근성 자동 감사 & AI 컨설팅', sub: '공개 URL을 입력하면 WCAG 2.2 · KWCAG 2.2 · EAA · ADA · JIS 접근성을 점검하고 Claude·Codex·Cursor용 AI 수정 프롬프트를 즉시 생성합니다.', run: '접근성 검사 실행', loading: 'URL 접근성 검사 중...', copy: 'AI 컨설팅 프롬프트 복사', copied: '클립보드에 복사되었습니다!', ok: '자동 검출된 위반이 없습니다. AI 프롬프트의 수동 검토 체크리스트를 확인하세요.' },
      ja: { title: 'APIキー不要のWebアクセシビリティ監査 & AIコンサルティング', sub: '公開URLを入力すると WCAG 2.2・JIS X 8341-3・EAA・ADA・KWCAG 2.2 をチェックし、AI修正プロンプトを自動生成します。', run: 'アクセシビリティ診断', loading: '診断中...', copy: 'AIコンサルプロンプトをコピー', copied: 'コピーしました！', ok: '自動検出された違反はありません。' },
      zh: { title: '免 API 密钥的 Web 无障碍审计与 AI 咨询', sub: '输入公开 URL 即可按 WCAG 2.2 / KWCAG 2.2 / EAA / ADA / JIS 规则检测，并生成可直接复制的 AI 修复提示词。', run: '开始无障碍检测', loading: '正在检测 URL...', copy: '复制 AI 咨询提示词', copied: '已复制到剪贴板！', ok: '未检测到自动化违规项。' },
      es: { title: 'Auditoría de Accesibilidad Web y Consultoría IA sin Claves', sub: 'Ingresa una URL pública para auditar WCAG 2.2 / EAA / ADA / KWCAG / JIS y copiar un prompt estructurado de remediación IA.', run: 'Ejecutar Auditoría', loading: 'Auditando URL...', copy: 'Copiar Prompt de Consultoría IA', copied: '¡Copiado!', ok: 'No se detectaron violaciones automáticas.' }
    };
    const langSel = document.getElementById('langSelect');
    const detected = (navigator.language || 'en').slice(0, 2);
    langSel.value = UI[detected] ? detected : 'en';
    function applyUi() {
      const t = UI[langSel.value] || UI.en;
      document.documentElement.lang = langSel.value;
      document.getElementById('heroTitle').textContent = t.title;
      document.getElementById('heroSub').textContent = t.sub;
      document.getElementById('runBtn').textContent = t.run;
      document.getElementById('copyPromptBtn').textContent = t.copy;
    }
    langSel.addEventListener('change', applyUi);
    applyUi();

    async function runAudit(url) {
      const t = UI[langSel.value] || UI.en;
      const statusBox = document.getElementById('statusBox');
      const resultBox = document.getElementById('resultBox');
      statusBox.textContent = t.loading;
      statusBox.classList.remove('hidden');
      resultBox.classList.add('hidden');
      try {
        const qs = new URLSearchParams({ url, lang: langSel.value, standard: document.getElementById('stdSelect').value });
        const res = await fetch(API_BASE + '/api/audit?' + qs.toString());
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
        statusBox.classList.add('hidden');
        resultBox.classList.remove('hidden');
        const s = data.audit.summary;
        document.getElementById('kpiGrid').innerHTML =
          '<div class="kpi"><div class="v">' + s.score + '/100</div><div class="l">Score (' + s.grade + ')</div></div>' +
          '<div class="kpi"><div class="v">' + s.bySeverity.critical + '</div><div class="l">Critical</div></div>' +
          '<div class="kpi"><div class="v">' + s.bySeverity.serious + '</div><div class="l">Serious</div></div>' +
          '<div class="kpi"><div class="v">' + (s.bySeverity.moderate + s.bySeverity.minor) + '</div><div class="l">Moderate/Minor</div></div>';
        const fc = document.getElementById('findingsContainer');
        fc.innerHTML = '';
        if (!data.grouped.length) {
          const p = document.createElement('p');
          p.style.color = 'var(--ok)';
          p.textContent = '✅ ' + t.ok;
          fc.appendChild(p);
        } else {
          for (const g of data.grouped) {
            const div = document.createElement('div');
            div.className = 'finding ' + g.severity;
            const head = document.createElement('div');
            head.className = 'f-head';
            head.textContent = '[' + g.severity.toUpperCase() + '] ' + g.title + ' (' + g.count + 'x)';
            const meta = document.createElement('div');
            meta.className = 'f-meta';
            meta.textContent = 'Role: ' + g.role + ' · WCAG ' + g.standards.wcag + ' · KWCAG ' + g.standards.kwcag + ' · ' + g.standards.eaa;
            const fix = document.createElement('div');
            fix.style.marginTop = '4px';
            fix.textContent = g.fix;
            div.append(head, meta, fix);
            fc.appendChild(div);
          }
        }
        document.getElementById('promptArea').value = data.consultingPrompt || '';
      } catch (err) {
        statusBox.textContent = 'Error: ' + (err.message || err);
      }
    }

    document.getElementById('auditForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runAudit(document.getElementById('urlInput').value.trim());
    });
    document.querySelectorAll('.samples button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('urlInput').value = btn.dataset.url;
        runAudit(btn.dataset.url);
      });
    });
    document.getElementById('copyPromptBtn').addEventListener('click', async () => {
      await navigator.clipboard.writeText(document.getElementById('promptArea').value);
      document.getElementById('copyMsg').textContent = (UI[langSel.value] || UI.en).copied;
    });
  </script>
</body>
</html>`;
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const url = new URL(request.url);

    if (url.pathname === '/api/audit' && request.method === 'GET') {
      const target = url.searchParams.get('url');
      if (!target) return jsonResponse({ error: 'Missing ?url= parameter' }, 400);
      const lang = normalizeLang(url.searchParams.get('lang'));
      const standard = STANDARDS[url.searchParams.get('standard')] ? url.searchParams.get('standard') : 'wcag';
      try {
        const fetched = await fetchSafePage(target);
        const audit = auditHtml(fetched.html, { url: fetched.finalUrl, mode: 'static-web' });
        const grouped = groupFindingsByRule(audit.findings).map((g) => ({
          ruleId: g.ruleId,
          severity: g.severity,
          role: g.role,
          count: g.items.length,
          standards: g.standards,
          title: pickText(g.rule?.title, lang),
          fix: pickText(g.rule?.fix, lang)
        }));
        const consultingPrompt = generateConsultingPrompt(audit, { lang, standard });
        return jsonResponse({ httpStatus: fetched.status, audit, grouped, consultingPrompt });
      } catch (err) {
        return jsonResponse({ error: err?.message || String(err) }, 400);
      }
    }

    if (url.pathname === '/api/audit-html' && request.method === 'POST') {
      try {
        const body = await request.json();
        const lang = normalizeLang(body?.lang);
        const standard = STANDARDS[body?.standard] ? body.standard : 'wcag';
        const audit = auditHtml(String(body?.html || ''), { url: null, mode: 'static-web' });
        const consultingPrompt = generateConsultingPrompt(audit, { lang, standard });
        return jsonResponse({ audit, consultingPrompt });
      } catch (err) {
        return jsonResponse({ error: err?.message || String(err) }, 400);
      }
    }

    const siteOrigin = `${url.protocol}//${url.host}`;

    if (url.pathname === '/robots.txt') {
      return new Response(renderRobotsTxt(siteOrigin), {
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' }
      });
    }
    if (url.pathname === '/sitemap.xml') {
      return new Response(renderSitemapXml(siteOrigin), {
        headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' }
      });
    }
    if (url.pathname === '/llms.txt') {
      return new Response(renderLlmsTxt(siteOrigin), {
        headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'public, max-age=3600' }
      });
    }
    if (url.pathname === '/llms-full.txt') {
      return new Response(renderLlmsFullTxt(siteOrigin), {
        headers: { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'public, max-age=3600' }
      });
    }

    return new Response(renderLandingHtml({ apiBase: '', siteOrigin }), {
      headers: { 'content-type': 'text/html; charset=utf-8' }
    });
  }
};
