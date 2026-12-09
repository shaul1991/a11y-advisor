import { MANUAL_CHECKLIST, RULES } from './standards.mjs';
import { groupFindingsByRule } from './consulting.mjs';

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escCsv(str) {
  const s = String(str ?? '').replace(/\r?\n/g, ' ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateVpatMarkdown(auditResult, { productName = 'Web Application', vendor = 'Organization', url = null } = {}) {
  const targetUrl = url || auditResult.url || '(local HTML)';
  const grouped = new Map(groupFindingsByRule(auditResult.findings || []).map((g) => [g.ruleId, g]));
  const dateStr = (auditResult.auditedAt || new Date().toISOString()).slice(0, 10);

  const lines = [
    `# VPAT® 2.5 Accessibility Conformance Report (Draft)`,
    '',
    `- **Product:** ${productName}`,
    `- **Vendor / Organization:** ${vendor}`,
    `- **Target URL:** ${targetUrl}`,
    `- **Evaluation Date:** ${dateStr}`,
    `- **Evaluation Method:** Automated audit via \`a11y-advisor v0.3.0\` (\`${auditResult.mode}\`) + manual verification required for full certification`,
    `- **Automated Score:** ${auditResult.summary.score}/100 (Grade ${auditResult.summary.grade})`,
    '',
    '> **Disclaimer:** Automated scanners detect deterministic DOM/markup issues (~30–40% of WCAG 2.2 criteria). Complete the manual checklist below with assistive technology before formal legal/procurement submission.',
    '',
    '## WCAG 2.2 (Level A & AA) / EN 301 549 (EAA) / Revised Section 508 Table',
    '',
    '| Rule ID | WCAG 2.2 | EAA (EN 301 549) | Conformance Level | Remarks & Automated Evidence |',
    '| --- | --- | --- | --- | --- |'
  ];

  for (const rule of Object.values(RULES)) {
    const hit = grouped.get(rule.id);
    const isBrowserOnlyInStatic = rule.mode === 'browser' && auditResult.mode !== 'browser-live';
    let status;
    let remarks;
    if (isBrowserOnlyInStatic) {
      status = 'Not Evaluated';
      remarks = 'Requires live browser rendering (`--browser` or Chrome Extension).';
    } else if (!hit) {
      status = 'Supports (Automated)';
      remarks = 'No automated violations detected.';
    } else if (hit.severity === 'critical' || hit.severity === 'serious') {
      status = 'Does Not Support';
      remarks = `${hit.items.length} violation(s): ${rule.title.en}`;
    } else {
      status = 'Partially Supports';
      remarks = `${hit.items.length} issue(s): ${rule.title.en}`;
    }
    lines.push(`| \`${rule.id}\` | ${rule.standards.wcag} | ${rule.standards.eaa} | **${status}** | ${remarks} |`);
  }

  lines.push('');
  lines.push('## Required Manual Verification Criteria');
  lines.push('');
  for (const item of MANUAL_CHECKLIST) {
    lines.push(`- [ ] **WCAG ${item.wcag}** — ${item.en}`);
  }

  return `${lines.join('\n')}\n`;
}

export function generateKwcagChecklistHtml(auditResult, { productName = '웹 서비스', brandName = 'a11y-advisor' } = {}) {
  const target = auditResult.url || '(로컬 HTML)';
  const grouped = new Map(groupFindingsByRule(auditResult.findings || []).map((g) => [g.ruleId, g]));

  const rows = Object.values(RULES).map((rule) => {
    const hit = grouped.get(rule.id);
    const isBrowserOnlyInStatic = rule.mode === 'browser' && auditResult.mode !== 'browser-live';
    let badgeClass = 'ok';
    let badgeText = '준수 (자동)';
    let note = '자동 검출 위반 없음';
    if (isBrowserOnlyInStatic) {
      badgeClass = 'na';
      badgeText = '실측 필요';
      note = 'Chrome Extension 또는 --browser 모드로 실제 렌더링 확인 필요';
    } else if (hit) {
      badgeClass = hit.severity === 'critical' || hit.severity === 'serious' ? 'fail' : 'warn';
      badgeText = hit.severity === 'critical' || hit.severity === 'serious' ? `미준수 (${hit.items.length}건)` : `보완 필요 (${hit.items.length}건)`;
      note = `${rule.title.ko} — ${rule.fix.ko}`;
    }
    return `<tr>
      <td><strong>${escHtml(rule.standards.kwcag)}</strong><br><small>WCAG ${escHtml(rule.standards.wcag)}</small></td>
      <td><code>${escHtml(rule.id)}</code></td>
      <td>${escHtml(rule.role)}</td>
      <td><span class="st ${badgeClass}">${escHtml(badgeText)}</span></td>
      <td>${escHtml(note)}</td>
    </tr>`;
  }).join('\n');

  const manualRows = MANUAL_CHECKLIST.map((m) =>
    `<tr><td><strong>${escHtml(m.kwcag)}</strong></td><td>${escHtml(m.ko)}</td><td><span class="st na">수동 심사</span></td></tr>`
  ).join('\n');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>KWCAG 2.2 웹 접근성 사전 진단표 — ${escHtml(productName)}</title>
  <style>
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:#f8fafc; color:#0f172a; line-height:1.55; }
    main { max-width:1040px; margin:0 auto; padding:32px 20px 60px; }
    h1 { margin:0 0 6px; font-size:24px; }
    .meta { color:#475569; font-size:14px; margin-bottom:20px; }
    .summary { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:24px; }
    .box { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:14px; }
    .box .v { font-size:26px; font-weight:800; }
    .box .l { font-size:12px; color:#64748b; }
    table { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; margin-bottom:28px; font-size:13px; }
    th, td { padding:10px 12px; border-bottom:1px solid #e2e8f0; text-align:left; vertical-align:top; }
    th { background:#f1f5f9; font-weight:700; }
    .st { display:inline-block; padding:2px 8px; border-radius:999px; font-weight:700; font-size:11px; white-space:nowrap; }
    .st.ok { background:#dcfce7; color:#166534; }
    .st.fail { background:#fee2e2; color:#991b1b; }
    .st.warn { background:#fef3c7; color:#92400e; }
    .st.na { background:#e2e8f0; color:#334155; }
    @media print { body { background:#fff; } }
  </style>
</head>
<body>
  <main>
    <h1>${escHtml(brandName)} · KWCAG 2.2 웹 접근성 사전 진단표</h1>
    <p class="meta">대상 서비스: <strong>${escHtml(productName)}</strong> · URL: ${escHtml(target)} · 진단 시각: ${escHtml(auditResult.auditedAt)} · 모드: ${escHtml(auditResult.mode)}</p>
    <section class="summary" aria-label="진단 요약">
      <div class="box"><div class="v">${auditResult.summary.score}/100</div><div class="l">자동 진단 점수 (${escHtml(auditResult.summary.grade)})</div></div>
      <div class="box"><div class="v">${auditResult.summary.bySeverity.critical}</div><div class="l">심각 (Critical)</div></div>
      <div class="box"><div class="v">${auditResult.summary.bySeverity.serious}</div><div class="l">중요 (Serious)</div></div>
      <div class="box"><div class="v">${auditResult.summary.bySeverity.moderate + auditResult.summary.bySeverity.minor}</div><div class="l">보통/경미</div></div>
    </section>
    <h2>1. KWCAG 2.2 자동 진단 항목</h2>
    <table>
      <thead><tr><th scope="col">KWCAG 2.2 항목</th><th scope="col">규칙 ID</th><th scope="col">담당</th><th scope="col">판정</th><th scope="col">비고 및 개선 가이드</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <h2>2. WA 품질인증 필수 수동 심사 항목</h2>
    <table>
      <thead><tr><th scope="col">KWCAG 2.2 항목</th><th scope="col">검증 내용</th><th scope="col">구분</th></tr></thead>
      <tbody>${manualRows}</tbody>
    </table>
  </main>
</body>
</html>`;
}

export function generateCsvReport(auditResult, { lang = 'en' } = {}) {
  const header = ['Rule ID', 'Severity', 'Role', 'Legal Risk', 'WCAG 2.2', 'KWCAG 2.2', 'EAA', 'ADA', 'JIS', 'Selector', 'Detail', 'Recommended Fix'];
  const lines = [header.map(escCsv).join(',')];
  for (const f of auditResult.findings || []) {
    const rule = RULES[f.ruleId];
    const fix = rule?.fix?.[lang] || rule?.fix?.en || '';
    lines.push([
      f.ruleId,
      f.severity,
      f.role,
      f.legalRisk,
      f.standards?.wcag || '',
      f.standards?.kwcag || '',
      f.standards?.eaa || '',
      f.standards?.ada || '',
      f.standards?.jis || '',
      f.selector || '',
      f.detail || '',
      fix
    ].map(escCsv).join(','));
  }
  // UTF-8 BOM for clean Excel opening with Korean/Japanese/Chinese text
  return `\uFEFF${lines.join('\n')}\n`;
}
