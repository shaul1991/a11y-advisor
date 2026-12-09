import { KWCAG_22_ITEMS, MANUAL_CHECKLIST, RULES } from './standards.mjs';
import { describeAuditMode, groupFindingsByRule } from './consulting.mjs';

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

const VPAT_WCAG_CRITERIA = [
  { sc: '1.1.1', name: 'Non-text Content', level: 'A', ruleIds: ['img-alt', 'img-alt-suspicious'] },
  { sc: '1.3.1', name: 'Info and Relationships', level: 'A', ruleIds: ['form-label', 'landmark-main', 'heading-h1', 'heading-order', 'table-headers', 'duplicate-id'] },
  { sc: '1.4.2', name: 'Audio Control', level: 'A', ruleIds: ['media-autoplay'] },
  { sc: '2.2.1', name: 'Timing Adjustable', level: 'A', ruleIds: ['meta-refresh-redirect'] },
  { sc: '2.4.1', name: 'Bypass Blocks', level: 'A', ruleIds: ['landmark-main', 'skip-link', 'iframe-title'] },
  { sc: '2.4.2', name: 'Page Titled', level: 'A', ruleIds: ['document-title'] },
  { sc: '2.4.3', name: 'Focus Order', level: 'A', ruleIds: ['tabindex-positive', 'dialog-accessible'] },
  { sc: '2.4.4', name: 'Link Purpose (In Context)', level: 'A', ruleIds: ['link-name', 'link-ambiguous'] },
  { sc: '3.1.1', name: 'Language of Page', level: 'A', ruleIds: ['html-has-lang'] },
  { sc: '3.3.1', name: 'Error Identification', level: 'A', ruleIds: ['form-error-describedby'] },
  { sc: '3.3.2', name: 'Labels or Instructions', level: 'A', ruleIds: ['form-label'] },
  { sc: '4.1.2', name: 'Name, Role, Value', level: 'A', ruleIds: ['button-name', 'link-name', 'aria-hidden-focus', 'aria-valid-role', 'dialog-accessible', 'iframe-title'] },
  { sc: '1.4.3', name: 'Contrast (Minimum)', level: 'AA', ruleIds: ['color-contrast'] },
  { sc: '1.4.4', name: 'Resize Text', level: 'AA', ruleIds: ['meta-viewport-zoom'] },
  { sc: '2.4.6', name: 'Headings and Labels', level: 'AA', ruleIds: ['heading-h1'] },
  { sc: '2.4.7', name: 'Focus Visible', level: 'AA', ruleIds: ['focus-outline-removed'] },
  { sc: '2.5.8', name: 'Target Size (Minimum)', level: 'AA', ruleIds: ['target-size'] }
];

function collectEvidence(audit) {
  const findings = new Map(groupFindingsByRule(audit.findings || []).map(group => [group.ruleId, group]));
  const checked = new Set(audit.checkedRuleIds || []);
  return ruleIds => ({
    hits: ruleIds.map(id => findings.get(id)).filter(Boolean),
    checked: ruleIds.filter(id => checked.has(id) || findings.has(id)),
    unconfirmed: ruleIds.filter(id => !checked.has(id) && !findings.has(id))
  });
}

export function generateVpatMarkdown(auditResult, { productName = 'Web Application', vendor = 'Organization', contact = '[Insert Contact Email]', url = null } = {}) {
  const targetUrl = url || auditResult.url || '(local HTML)';
  const evidenceFor = collectEvidence(auditResult);
  const dateStr = (auditResult.auditedAt || new Date().toISOString()).slice(0, 10);
  function remarksFor(criterion) {
    const { hits, checked, unconfirmed } = evidenceFor(criterion.ruleIds);
    const remarks = [];
    if (hits.length) {
      const counts = hits.map(group => `${group.ruleId} (${group.items.length})`);
      remarks.push(`Automated findings: ${counts.join(', ')}.`);
      remarks.push(`Recorded checks: ${checked.join(', ')}.`);
    } else if (checked.length) {
      remarks.push(`No findings from the recorded checks: ${checked.join(', ')}.`);
    }
    if (unconfirmed.length) remarks.push(`No execution evidence: ${unconfirmed.join(', ')}.`);
    return remarks.join(' ');
  }

  const renderTable = (level) => {
    const rows = VPAT_WCAG_CRITERIA.filter((c) => c.level === level).map((c) => {
      return `| ${c.sc} ${c.name} (Level ${c.level}) | Pending manual evaluation | ${remarksFor(c)} |`;
    });
    return [
      '| Criteria | Conformance Level | Remarks and Explanations |',
      '| --- | --- | --- |',
      ...rows
    ].join('\n');
  };

  return [
    `# Accessibility Conformance Report (Draft) — ITI VPAT® Version 2.5 Format`,
    '',
    '## Product & Report Information',
    `- **Name of Product/Version:** ${productName}`,
    `- **Report Date:** ${dateStr}`,
    `- **Product Description:** Web interface at ${targetUrl}`,
    `- **Vendor / Organization:** ${vendor}`,
    `- **Contact Information:** ${contact}`,
    `- **Notes:** Automated evidence from \`a11y-advisor ${auditResult.version || "(version unrecorded)"}\` (\`${describeAuditMode(auditResult)}\`, automated score ${auditResult.summary.score}/100). This draft covers automated deterministic rules only and is NOT a completed legal ACR until manual assistive-technology verification is finished.`,
    `- **Evaluation Methods Used:** Automated deterministic HTML/DOM audit via \`a11y-advisor\`. Manual keyboard, screen reader, zoom/reflow, and media testing must be appended before publication.`,
    '',
    '## Scope',
    'Selected WCAG 2.2 Level A and AA criteria are mapped below for a reviewer to complete a VPAT® 2.5 draft. The score describes the observed checks on the submitted content. Assign a conformance level after evaluating the product and completing the remaining criteria.',
    '',
    '## Table 1: Success Criteria, Level A (Automated Subset)',
    '',
    renderTable('A'),
    '',
    '## Table 2: Success Criteria, Level AA (Automated Subset)',
    '',
    renderTable('AA'),
    '',
    '## Required Manual Verification Checklist (Before Final ACR Sign-off)',
    '',
    ...MANUAL_CHECKLIST.map((item) => `- [ ] **WCAG ${item.wcag}** — ${item.en}`),
    ''
  ].join('\n');
}

export function generateKwcagChecklistHtml(auditResult, { productName = '웹 서비스', brandName = 'a11y-advisor' } = {}) {
  const target = auditResult.url || '(로컬 HTML)';
  const evidenceFor = collectEvidence(auditResult);
  let observedCount = 0;
  let noFindingCount = 0;
  let unconfirmedCount = 0;

  const rows = KWCAG_22_ITEMS.map(item => {
    const { hits, checked, unconfirmed } = evidenceFor(item.ruleIds);
    let status;
    let style;
    const notes = [];
    if (hits.length) {
      observedCount++;
      status = '자동 발견 사항 있음';
      style = 'warn';
      notes.push(hits.map(hit => `${RULES[hit.ruleId]?.title?.ko || hit.ruleId} (${hit.items.length}건)`).join(' / '));
      notes.push(`실행한 규칙: ${checked.join(', ')}.`);
    } else if (checked.length) {
      noFindingCount++;
      status = '실행한 규칙에서 미검출';
      style = 'na';
      notes.push(`실행한 규칙: ${checked.join(', ')}.`);
    } else {
      unconfirmedCount++;
      status = '수동 확인 필요';
      style = 'na';
      if (!item.ruleIds.length) notes.push('연결된 자동 규칙이 없습니다.');
    }
    if (unconfirmed.length) notes.push(`실행 근거가 없는 규칙: ${unconfirmed.join(', ')}.`);
    return `<tr>
      <td>${escHtml(item.principle)}</td>
      <td><strong>${escHtml(item.id)} ${escHtml(item.name)}</strong></td>
      <td><span class="st ${style}">${status}</span></td>
      <td>${escHtml(notes.join(' '))}</td>
    </tr>`;
  }).join('\n');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>KWCAG 2.2 (KS X OT0003) 33개 검사항목 사전 진단표 — ${escHtml(productName)}</title>
  <style>
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:#f8fafc; color:#0f172a; line-height:1.55; }
    main { max-width:1080px; margin:0 auto; padding:32px 20px 60px; }
    h1 { margin:0 0 6px; font-size:24px; }
    .meta { color:#475569; font-size:14px; margin-bottom:16px; }
    .notice { background:#fffbeb; border:1px solid #fde68a; border-radius:10px; padding:12px 14px; font-size:13px; color:#78350f; margin-bottom:20px; }
    .summary { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:24px; }
    .box { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:14px; }
    .box .v { font-size:26px; font-weight:800; }
    .box .l { font-size:12px; color:#64748b; }
    table { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; font-size:13px; }
    th, td { padding:10px 12px; border-bottom:1px solid #e2e8f0; text-align:left; vertical-align:top; }
    th { background:#f1f5f9; font-weight:700; }
    .st { display:inline-block; padding:2px 8px; border-radius:999px; font-weight:700; font-size:11px; white-space:nowrap; }
    .st.warn { background:#fef3c7; color:#92400e; }
    .st.na { background:#e2e8f0; color:#334155; }
    @media print { body { background:#fff; } }
  </style>
</head>
<body>
  <main>
    <h1>${escHtml(brandName)} · KWCAG 2.2 (33개 공식 검사항목) 사전 진단표</h1>
    <p class="meta">대상: <strong>${escHtml(productName)}</strong> · URL: ${escHtml(target)} · 진단 시각: ${escHtml(auditResult.auditedAt)} · 모드: ${escHtml(describeAuditMode(auditResult))}</p>
    <div class="notice"><strong>기준 출처 및 한계:</strong> 국가표준 「한국형 웹 콘텐츠 접근성 지침 2.2 (KWCAG 2.2, KS X OT0003)」 4원칙 14지침 33개 검사항목 기준입니다. 자동 검사는 마크업·구조 오류의 사전 점검용이며, WA 품질인증 최종 심사는 전문가·사용자 수동 평가가 필수입니다.</div>
    <section class="summary" aria-label="진단 요약">
      <div class="box"><div class="v">${auditResult.summary.score}/100</div><div class="l">자동 진단 점수 (${escHtml(auditResult.summary.grade)})</div></div>
      <div class="box"><div class="v">33</div><div class="l">KWCAG 2.2 전체 항목</div></div>
      <div class="box"><div class="v">${observedCount}</div><div class="l">자동 발견 사항이 있는 항목</div></div>
      <div class="box"><div class="v">${noFindingCount} / ${unconfirmedCount}</div><div class="l">실행 범위 내 미검출 / 실행 근거 없음</div></div>
    </section>
    <table>
      <thead><tr><th scope="col">원칙</th><th scope="col">KWCAG 2.2 검사항목 (33개)</th><th scope="col">자동 점검 결과</th><th scope="col">근거 및 안내</th></tr></thead>
      <tbody>${rows}</tbody>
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
  return `\uFEFF${lines.join('\n')}\n`;
}
