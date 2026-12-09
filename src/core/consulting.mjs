import { MANUAL_CHECKLIST, RULES, STANDARDS } from './standards.mjs';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SEVERITY_RANK = { critical: 0, serious: 1, moderate: 2, minor: 3 };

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

export function generateConsultingPrompt(auditResult, { lang = 'en', standard = 'wcag', includeManual = true } = {}) {
  const isKo = lang === 'ko';
  const std = STANDARDS[standard] || STANDARDS.wcag;
  const grouped = groupFindingsByRule(auditResult.findings || []);
  const targetLabel = auditResult.url || (isKo ? '제공된 HTML/컴포넌트' : 'Provided HTML/Component');

  const lines = [];
  if (isKo) {
    lines.push('# 웹 접근성 AI 컨설팅 및 코드 수정 요청');
    lines.push('');
    lines.push('당신은 WCAG 2.2 AA · KWCAG 2.2 · EAA · ADA · JIS X 8341-3에 정통한 시니어 웹 접근성(a11y) 엔지니어이자 디자인 시스템 컨설턴트입니다.');
    lines.push(`아래는 \`a11y-advisor\`의 결정론적 검사 결과입니다. 대상: **${targetLabel}**`);
    lines.push(`- 점수: **${auditResult.summary.score}/100 (등급 ${auditResult.summary.grade})** · 총 ${auditResult.summary.totalFindings}건 (${auditResult.summary.uniqueRulesViolated}개 규칙)`);
    lines.push(`- 기준 우선순위: **${std.name.ko}**`);
    lines.push(`- 검사 모드: \`${auditResult.mode}\`${auditResult.mode === 'static' ? ' (정적 HTML 기준 — 색상 대비·터치 크기·포커스 링은 Chrome Extension 또는 브라우저에서 추가 확인 필요)' : ' (실제 렌더링 DOM + 색상 대비/타깃 크기 포함)'}`);
    lines.push('');
    lines.push('## 요청 사항');
    lines.push('1. 아래 위반 항목을 **법적·심사 리스크(Critical -> Serious -> Moderate -> Minor)** 순으로 우선순위화하세요.');
    lines.push('2. 각 항목마다 **Before / After 코드 패치(HTML/JSX/CSS)**를 바로 적용 가능한 형태로 제안하세요.');
    lines.push('3. 개발자 · 디자이너 · 기획/콘텐츠 담당자가 각각 확인해야 할 액션을 분리해 정리하세요.');
    lines.push('4. 자동 검사가 잡지 못하는 수동 검증 항목에 대한 테스트 시나리오를 제시하세요.');
  } else {
    lines.push('# Web Accessibility AI Consulting & Remediation Request');
    lines.push('');
    lines.push('You are a senior Web Accessibility (a11y) Engineer & Design Systems Consultant specializing in WCAG 2.2 AA, KWCAG 2.2, EAA (EN 301 549), US ADA, and JIS X 8341-3.');
    lines.push(`Below is the deterministic audit output from \`a11y-advisor\` for: **${targetLabel}**`);
    lines.push(`- Score: **${auditResult.summary.score}/100 (Grade ${auditResult.summary.grade})** · ${auditResult.summary.totalFindings} findings across ${auditResult.summary.uniqueRulesViolated} rules`);
    lines.push(`- Primary Compliance Focus: **${std.name.en}**`);
    lines.push(`- Audit Mode: \`${auditResult.mode}\`${auditResult.mode === 'static' ? ' (Static HTML — verify computed color contrast, target size, and focus styles in the Chrome Extension or browser)' : ' (Live rendered DOM including contrast & target size)'}`);
    lines.push('');
    lines.push('## What I Need From You');
    lines.push('1. Prioritize fixes by **legal & user impact** (Critical -> Serious -> Moderate -> Minor).');
    lines.push('2. Provide concrete **Before / After code patches (HTML/JSX/CSS)** I can apply immediately.');
    lines.push('3. Split follow-up actions by role (**Developer**, **Designer**, **Content/PM**).');
    lines.push('4. Include targeted verification steps for the manual-only accessibility checks listed at the bottom.');
  }

  lines.push('');
  lines.push(isKo ? '## 자동 검출된 위반 항목' : '## Automated Findings');

  if (!grouped.length) {
    lines.push(isKo
      ? '- 자동 검출된 위반 사항이 없습니다. 아래 수동 검토 체크리스트를 중심으로 키보드·스크린리더·색상 대비 검증을 진행해 주세요.'
      : '- No automated violations detected. Focus the consulting review on the manual verification checklist below.');
  } else {
    for (const g of grouped) {
      const title = g.rule?.title?.[isKo ? 'ko' : 'en'] || g.ruleId;
      const fix = g.rule?.fix?.[isKo ? 'ko' : 'en'] || '';
      const stdSummary = `WCAG ${g.standards.wcag} | KWCAG ${g.standards.kwcag} | ${g.standards.eaa} | ADA: ${g.standards.ada}`;
      lines.push('');
      lines.push(`### [${g.severity.toUpperCase()}] ${title} (\`${g.ruleId}\`, ${g.items.length}x)`);
      lines.push(`- ${isKo ? '담당 역할' : 'Owner Role'}: \`${g.role}\` · ${isKo ? '규제 리스크' : 'Compliance Risk'}: \`${g.legalRisk}\``);
      lines.push(`- ${isKo ? '규제 매핑' : 'Standards'}: ${stdSummary}`);
      lines.push(`- ${isKo ? '권장 조치' : 'Recommended Fix'}: ${fix}`);
      const sampleItems = g.items.slice(0, 5);
      for (const item of sampleItems) {
        const loc = item.selector ? `\`${item.selector}\`` : '';
        const snip = item.snippet ? ` — \`${item.snippet}\`` : '';
        const det = item.detail ? ` (${item.detail})` : '';
        lines.push(`  - ${loc}${snip}${det}`.trim());
      }
      if (g.items.length > 5) {
        lines.push(isKo ? `  - ... 외 ${g.items.length - 5}건` : `  - ... and ${g.items.length - 5} more occurrences`);
      }
    }
  }

  if (includeManual) {
    lines.push('');
    lines.push(isKo
      ? '## 자동화가 잡지 못하는 필수 수동 검토 체크리스트 (~60% 영역)'
      : '## Required Manual Accessibility Checks (Beyond Automated Scanners)');
    for (const item of MANUAL_CHECKLIST) {
      lines.push(`- [ ] **[WCAG ${item.wcag} / KWCAG ${item.kwcag}]** ${isKo ? item.ko : item.en}`);
    }
  }

  return lines.join('\n');
}

export function renderHtmlReport(auditResult, { lang = 'en', standard = 'wcag' } = {}) {
  const isKo = lang === 'ko';
  const grouped = groupFindingsByRule(auditResult.findings || []);
  const promptText = generateConsultingPrompt(auditResult, { lang, standard });
  const target = auditResult.url || (isKo ? 'HTML 스니펫' : 'HTML Snippet');

  const rowsHtml = grouped.length
    ? grouped.map((g) => {
        const title = g.rule?.title?.[isKo ? 'ko' : 'en'] || g.ruleId;
        const fix = g.rule?.fix?.[isKo ? 'ko' : 'en'] || '';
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
    : `<p class="ok">${isKo ? '자동 검출된 위반 사항이 없습니다.' : 'No automated violations detected.'}</p>`;

  const manualHtml = MANUAL_CHECKLIST.map((m) =>
    `<li><strong>[WCAG ${escHtml(m.wcag)} / KWCAG ${escHtml(m.kwcag)}]</strong> ${escHtml(isKo ? m.ko : m.en)}</li>`
  ).join('\n');

  return `<!doctype html>
<html lang="${isKo ? 'ko' : 'en'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>a11y-advisor Report — ${escHtml(target)}</title>
  <style>
    :root { --bg:#0b1020; --panel:#121933; --text:#eef2ff; --muted:#9fb0d6; --border:#27345f; --crit:#ff5d73; --ser:#ff9f43; --mod:#feca57; --min:#48dbfb; --ok:#2ecc71; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.55; }
    main { max-width:960px; margin:0 auto; padding:32px 20px 64px; }
    h1,h2 { margin-top:0; }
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
    .fix { margin:6px 0 10px; }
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
    <h1>a11y-advisor ${isKo ? '웹 접근성 컨설팅 리포트' : 'Web Accessibility Consulting Report'}</h1>
    <p class="meta">${escHtml(target)} · ${escHtml(auditResult.auditedAt)} · mode: ${escHtml(auditResult.mode)}</p>
    <section class="kpis" aria-label="Summary">
      <div class="kpi"><div class="val">${auditResult.summary.score}/100</div><div class="lbl">${isKo ? '접근성 점수' : 'Score'} (${escHtml(auditResult.summary.grade)})</div></div>
      <div class="kpi"><div class="val">${auditResult.summary.bySeverity.critical}</div><div class="lbl">Critical</div></div>
      <div class="kpi"><div class="val">${auditResult.summary.bySeverity.serious}</div><div class="lbl">Serious</div></div>
      <div class="kpi"><div class="val">${auditResult.summary.bySeverity.moderate + auditResult.summary.bySeverity.minor}</div><div class="lbl">Moderate / Minor</div></div>
    </section>
    <h2>${isKo ? '자동 검출 항목 (규제 매핑)' : 'Automated Findings (Compliance Mapped)'}</h2>
    ${rowsHtml}
    <h2>${isKo ? 'AI 컨설팅 프롬프트 (Claude / Codex / Cursor 복사용)' : 'AI Consulting Prompt (Copy to Claude / Codex / Cursor)'}</h2>
    <textarea id="ai-prompt" readonly aria-label="AI Consulting Prompt">${escHtml(promptText)}</textarea>
    <button type="button" onclick="navigator.clipboard?.writeText(document.getElementById('ai-prompt').value)">${isKo ? 'AI 컨설팅 프롬프트 복사' : 'Copy AI Consulting Prompt'}</button>
    <h2 style="margin-top:32px">${isKo ? '수동 검토 체크리스트 (~60% 영역)' : 'Manual Verification Checklist'}</h2>
    <ul>${manualHtml}</ul>
  </main>
</body>
</html>`;
}
