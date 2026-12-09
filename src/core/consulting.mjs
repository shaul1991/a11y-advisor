import { MANUAL_CHECKLIST, RULES, STANDARDS, normalizeLang, pickText } from './standards.mjs';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SEVERITY_RANK = { critical: 0, serious: 1, moderate: 2, minor: 3 };

const COPY = {
  heading: {
    en: '# Web Accessibility AI Consulting & Remediation Request',
    ko: '# 웹 접근성 AI 컨설팅 및 코드 수정 요청',
    ja: '# Web アクセシビリティ AI コンサルティング・修正依頼',
    zh: '# Web 无障碍 AI 咨询与代码修复请求',
    es: '# Solicitud de Consultoría IA y Corrección de Accesibilidad Web'
  },
  persona: {
    en: 'You are a senior Web Accessibility (a11y) Engineer & Design Systems Consultant specializing in WCAG 2.2 AA, KWCAG 2.2, EAA (EN 301 549), US ADA, and JIS X 8341-3.',
    ko: '당신은 WCAG 2.2 AA · KWCAG 2.2 · EAA · ADA · JIS X 8341-3에 정통한 시니어 웹 접근성(a11y) 엔지니어이자 디자인 시스템 컨설턴트입니다.',
    ja: 'あなたは WCAG 2.2 AA・JIS X 8341-3・EAA・ADA・KWCAG 2.2 に精通したシニア Web アクセシビリティエンジニア兼デザインシステムコンサルタントです。',
    zh: '你是一位精通 WCAG 2.2 AA、KWCAG 2.2、EAA (EN 301 549)、美国 ADA 与 JIS X 8341-3 的资深 Web 无障碍工程师与设计系统顾问。',
    es: 'Eres un ingeniero senior de accesibilidad web (a11y) y consultor de sistemas de diseño experto en WCAG 2.2 AA, EAA (EN 301 549), ADA, KWCAG 2.2 y JIS X 8341-3.'
  },
  requestsTitle: {
    en: '## What I Need From You',
    ko: '## 요청 사항',
    ja: '## 依頼内容',
    zh: '## 请协助完成以下内容',
    es: '## Qué necesito de ti'
  },
  requestsList: {
    en: [
      '1. Prioritize fixes by **legal & user impact** (Critical -> Serious -> Moderate -> Minor).',
      '2. Provide concrete **Before / After code patches (HTML/JSX/CSS)** I can apply immediately.',
      '3. Split follow-up actions by role (**Developer**, **Designer**, **Content/PM**).',
      '4. Include targeted verification steps for the manual-only accessibility checks listed at the bottom.'
    ],
    ko: [
      '1. 아래 위반 항목을 **법적·심사 리스크(Critical -> Serious -> Moderate -> Minor)** 순으로 우선순위화하세요.',
      '2. 각 항목마다 **Before / After 코드 패치(HTML/JSX/CSS)**를 바로 적용 가능한 형태로 제안하세요.',
      '3. 개발자 · 디자이너 · 기획/콘텐츠 담당자가 각각 확인해야 할 액션을 분리해 정리하세요.',
      '4. 자동 검사가 잡지 못하는 수동 검증 항목에 대한 테스트 시나리오를 제시하세요.'
    ],
    ja: [
      '1. 以下の違反項目を **法的・ユーザー影響度 (Critical -> Serious -> Moderate -> Minor)** 順に優先順位付けしてください。',
      '2. 各項目についてそのまま適用できる **Before / After コードパッチ (HTML/JSX/CSS)** を提示してください。',
      '3. 開発者・デザイナー・コンテンツ担当ごとのアクションを分けて整理してください。',
      '4. 自動検査では検出できない手動チェック項目の検証手順を提案してください。'
    ],
    zh: [
      '1. 按 **合规与用户影响 (Critical -> Serious -> Moderate -> Minor)** 对以下问题排序。',
      '2. 为每项问题提供可直接应用的 **Before / After 代码补丁 (HTML/JSX/CSS)**。',
      '3. 按角色（**开发**、**设计**、**内容/产品**）拆分后续行动项。',
      '4. 为文末自动扫描无法覆盖的手工验证项提供具体测试步骤。'
    ],
    es: [
      '1. Prioriza las correcciones por **impacto legal y de usuario** (Critical -> Serious -> Moderate -> Minor).',
      '2. Proporciona parches **Before / After (HTML/JSX/CSS)** listos para aplicar.',
      '3. Separa las acciones por rol (**Desarrollo**, **Diseño**, **Contenido/PM**).',
      '4. Añade pasos de verificación para la lista manual del final.'
    ]
  },
  findingsTitle: {
    en: '## Automated Findings',
    ko: '## 자동 검출된 위반 항목',
    ja: '## 自動検出された違反項目',
    zh: '## 自动检测出的问题',
    es: '## Hallazgos automáticos'
  },
  noFindings: {
    en: '- No automated violations detected. Focus the consulting review on the manual verification checklist below.',
    ko: '- 자동 검출된 위반 사항이 없습니다. 아래 수동 검토 체크리스트를 중심으로 키보드·스크린리더·색상 대비 검증을 진행해 주세요.',
    ja: '- 自動検出された違反はありません。以下の手動チェックリストを中心に検証してください。',
    zh: '- 未检测到自动化违规项。请重点结合下方手工检查清单进行键盘、读屏器与对比度审查。',
    es: '- No se detectaron violaciones automáticas. Centra la revisión en la lista manual inferior.'
  },
  manualTitle: {
    en: '## Required Manual Accessibility Checks',
    ko: '## 자동화가 잡지 못하는 필수 수동 검토 체크리스트',
    ja: '## 自動検査では検出できない必須手動チェックリスト',
    zh: '## 自动化工具无法覆盖的必备手工检查清单',
    es: '## Lista obligatoria de verificación manual'
  },
  copyBtn: {
    en: 'Copy AI Consulting Prompt',
    ko: 'AI 컨설팅 프롬프트 복사',
    ja: 'AI コンサルティングプロンプトをコピー',
    zh: '复制 AI 咨询提示词',
    es: 'Copiar prompt de consultoría IA'
  }
};

export function groupFindingsByRule(findings) {
  const map = new Map();
  for (const f of findings) {
    if (!map.has(f.ruleId)) {
      map.set(f.ruleId, {
        ruleId: f.ruleId,
        rule: RULES[f.ruleId],
        severity: f.severity,
        role: f.role,
        legalRisk: f.legalRisk,
        standards: f.standards,
        items: []
      });
    }
    map.get(f.ruleId).items.push(f);
  }
  return [...map.values()].sort((a, b) => (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9));
}

export function describeAuditMode(audit) {
  if (!audit.browserState) return audit.mode;
  const { device, viewport, state } = audit.browserState;
  return `${audit.mode} · ${device} ${viewport.width}×${viewport.height} · ${state}`;
}

export function generateConsultingPrompt(auditResult, { lang = 'en', standard = 'wcag', includeManual = true } = {}) {
  const l = normalizeLang(lang);
  const std = STANDARDS[standard] || STANDARDS.wcag;
  const grouped = groupFindingsByRule(auditResult.findings || []);
  const targetLabel = auditResult.url || 'HTML/Component';

  const lines = [
    pickText(COPY.heading, l),
    '',
    pickText(COPY.persona, l),
    `Target: **${targetLabel}**`,
    `- Score: **${auditResult.summary.score}/100 (Grade ${auditResult.summary.grade})** · ${auditResult.summary.totalFindings} findings (${auditResult.summary.uniqueRulesViolated} rules)`,
    `- Primary Compliance Focus: **${pickText(std.name, l)}**`,
    `- Audit Mode: \`${describeAuditMode(auditResult)}\``,
    '',
    pickText(COPY.requestsTitle, l),
    ...(COPY.requestsList[l] || COPY.requestsList.en),
    '',
    pickText(COPY.findingsTitle, l)
  ];

  if (!grouped.length) {
    lines.push(pickText(COPY.noFindings, l));
  } else {
    for (const g of grouped) {
      const title = pickText(g.rule?.title, l) || g.ruleId;
      const fix = pickText(g.rule?.fix, l) || '';
      const stdSummary = `WCAG ${g.standards.wcag} | KWCAG ${g.standards.kwcag} | ${g.standards.eaa} | ADA: ${g.standards.ada} | JIS ${g.standards.jis}`;
      lines.push('');
      lines.push(`### [${g.severity.toUpperCase()}] ${title} (\`${g.ruleId}\`, ${g.items.length}x)`);
      lines.push(`- Role: \`${g.role}\` · Legal Risk: \`${g.legalRisk}\``);
      lines.push(`- Standards: ${stdSummary}`);
      lines.push(`- Recommended Fix: ${fix}`);
      for (const item of g.items.slice(0, 5)) {
        const loc = item.selector ? `\`${item.selector}\`` : '';
        const snip = item.snippet ? ` — \`${item.snippet}\`` : '';
        const det = item.detail ? ` (${item.detail})` : '';
        lines.push(`  - ${loc}${snip}${det}`.trim());
      }
      if (g.items.length > 5) {
        lines.push(`  - ... +${g.items.length - 5} more`);
      }
    }
  }

  if (includeManual) {
    lines.push('');
    lines.push(pickText(COPY.manualTitle, l));
    for (const item of MANUAL_CHECKLIST) {
      lines.push(`- [ ] **[WCAG ${item.wcag} / KWCAG ${item.kwcag}]** ${item[l] || item.en}`);
    }
  }

  return lines.join('\n');
}

function renderGroupedFindings(findings, l) {
  const grouped = groupFindingsByRule(findings);
  return grouped.length
    ? grouped.map((g) => {
        const title = pickText(g.rule?.title, l) || g.ruleId;
        const fix = pickText(g.rule?.fix, l) || '';
        const snippets = g.items.slice(0, 4).map((i) => `<li><code>${escHtml(i.snippet || i.selector || '')}</code> ${i.detail ? `<span class="muted">(${escHtml(i.detail)})</span>` : ''}</li>`).join('');
        return `<article class="card sev-${escHtml(g.severity)}">
          <div class="card-head">
            <span class="badge sev-${escHtml(g.severity)}">${escHtml(g.severity.toUpperCase())}</span>
            <span class="badge role">${escHtml(g.role)}</span>
            <strong>${escHtml(title)}</strong>
            <span class="count">${g.items.length}x</span>
          </div>
          <p class="std">WCAG ${escHtml(g.standards.wcag)} · KWCAG ${escHtml(g.standards.kwcag)} · ${escHtml(g.standards.eaa)} · ADA: ${escHtml(g.standards.ada)} · JIS ${escHtml(g.standards.jis)}</p>
          <p class="fix">${escHtml(fix)}</p>
          <ul class="samples">${snippets}</ul>
        </article>`;
      }).join('\n')
    : `<p class="ok">${escHtml(pickText(COPY.noFindings, l))}</p>`;
}

export function renderHtmlReport(auditResult, { lang = 'en', standard = 'wcag', brandName = 'a11y-advisor' } = {}) {
  const l = normalizeLang(lang);
  const promptText = generateConsultingPrompt(auditResult, { lang: l, standard });
  const target = auditResult.url || 'HTML Snippet';
  const brand = String(brandName || 'a11y-advisor');

  const manualHtml = MANUAL_CHECKLIST.map((m) =>
    `<li><strong>[WCAG ${escHtml(m.wcag)} / KWCAG ${escHtml(m.kwcag)}]</strong> ${escHtml(m[l] || m.en)}</li>`
  ).join('\n');

  return `<!doctype html>
<html lang="${escHtml(l)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(brand)} Report — ${escHtml(target)}</title>
  <style>
    :root { --bg:#0b1020; --panel:#121933; --text:#eef2ff; --muted:#9fb0d6; --border:#27345f; --crit:#ff5d73; --ser:#ff9f43; --mod:#feca57; --min:#48dbfb; --ok:#2ecc71; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.55; }
    main { max-width:960px; margin:0 auto; padding:32px 20px 64px; }
    .meta { color:var(--muted); font-size:14px; margin-bottom:20px; }
    .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:12px; margin:20px 0 28px; }
    .kpi { background:var(--panel); border:1px solid var(--border); border-radius:12px; padding:14px; }
    .kpi .val { font-size:28px; font-weight:700; }
    .kpi .lbl { color:var(--muted); font-size:12px; text-transform:uppercase; }
    .card { background:var(--panel); border:1px solid var(--border); border-left:4px solid var(--mod); border-radius:10px; padding:16px; margin-bottom:14px; }
    .card.sev-critical { border-left-color:var(--crit); }
    .card.sev-serious { border-left-color:var(--ser); }
    .card.sev-minor { border-left-color:var(--min); }
    .card-head { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:8px; }
    .badge { font-size:11px; font-weight:700; padding:2px 8px; border-radius:999px; background:#233058; }
    .badge.sev-critical { background:#4b1523; color:#ff9aa8; }
    .badge.sev-serious { background:#4d2c10; color:#ffc485; }
    .badge.sev-moderate { background:#473d10; color:#ffe28a; }
    .badge.sev-minor { background:#103a47; color:#96ebff; }
    .count { margin-left:auto; color:var(--muted); font-size:13px; }
    .std { font-size:12px; color:var(--muted); margin:4px 0 8px; }
    .samples { margin:0; padding-left:18px; font-size:13px; }
    .samples code { background:#090d1a; padding:2px 6px; border-radius:4px; word-break:break-all; }
    .muted { color:var(--muted); }
    .ok { color:var(--ok); font-weight:600; }
    textarea { width:100%; min-height:280px; background:#090d1a; color:var(--text); border:1px solid var(--border); border-radius:10px; padding:14px; font-family:ui-monospace,monospace; font-size:13px; }
    button { margin-top:10px; background:#4f6ef7; color:#fff; border:none; border-radius:8px; padding:10px 16px; font-weight:600; cursor:pointer; }
    button:focus-visible { outline:3px solid #96ebff; outline-offset:2px; }
  </style>
</head>
<body>
  <main>
    <h1>${escHtml(brand)}</h1>
    <p class="meta">${escHtml(target)} · ${escHtml(auditResult.auditedAt)} · mode: ${escHtml(describeAuditMode(auditResult))}</p>
    <section class="kpis" aria-label="Summary">
      <div class="kpi"><div class="val">${auditResult.summary.score}/100</div><div class="lbl">Score (${escHtml(auditResult.summary.grade)})</div></div>
      <div class="kpi"><div class="val">${auditResult.summary.bySeverity.critical}</div><div class="lbl">Critical</div></div>
      <div class="kpi"><div class="val">${auditResult.summary.bySeverity.serious}</div><div class="lbl">Serious</div></div>
      <div class="kpi"><div class="val">${auditResult.summary.bySeverity.moderate + auditResult.summary.bySeverity.minor}</div><div class="lbl">Moderate / Minor</div></div>
    </section>
    <h2>${escHtml(pickText(COPY.findingsTitle, l).replace(/^#+\s*/, ''))}</h2>
    ${renderGroupedFindings(auditResult.findings || [], l)}
    ${auditResult.initialAudit ? `<details><summary>${escHtml(describeAuditMode(auditResult.initialAudit))} · ${auditResult.initialAudit.summary.score}/100</summary>
      ${renderGroupedFindings(auditResult.initialAudit.findings, l)}</details>` : ''}
    <h2>AI Consulting Prompt</h2>
    <textarea id="ai-prompt" readonly aria-label="AI Consulting Prompt">${escHtml(promptText)}</textarea>
    <button type="button" onclick="navigator.clipboard?.writeText(document.getElementById('ai-prompt').value)">${escHtml(pickText(COPY.copyBtn, l))}</button>
    <h2 style="margin-top:32px">${escHtml(pickText(COPY.manualTitle, l).replace(/^#+\s*/, ''))}</h2>
    <ul>${manualHtml}</ul>
  </main>
</body>
</html>`;
}
