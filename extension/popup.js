const RULE_META = {
  'html-has-lang': { sev: 'serious', role: 'developer', wcag: '3.1.1 (A)', kwcag: '3.1.1 기본 언어', en: 'Missing/invalid <html lang>', ko: '<html lang> 누락/오류' },
  'document-title': { sev: 'serious', role: 'content', wcag: '2.4.2 (A)', kwcag: '2.4.2 제목 제공', en: 'Missing <title>', ko: '<title> 누락' },
  'meta-viewport-zoom': { sev: 'critical', role: 'developer', wcag: '1.4.4 (AA)', kwcag: '1.4.4 텍스트 확대', en: 'Viewport blocks zoom', ko: 'viewport 확대 차단' },
  'img-alt': { sev: 'critical', role: 'content', wcag: '1.1.1 (A)', kwcag: '1.1.1 대체 텍스트', en: 'Image missing alt', ko: '이미지 alt 누락' },
  'img-alt-suspicious': { sev: 'moderate', role: 'content', wcag: '1.1.1 (A)', kwcag: '1.1.1 대체 텍스트', en: 'Placeholder/filename alt', ko: '의미 없는 alt 문구' },
  'form-label': { sev: 'critical', role: 'developer', wcag: '3.3.2 (A)', kwcag: '3.3.2 레이블 제공', en: 'Unlabeled form control', ko: '입력 서식 레이블 누락' },
  'button-name': { sev: 'critical', role: 'developer', wcag: '4.1.2 (A)', kwcag: '4.1.2 이름·역할·값', en: 'Empty button name', ko: '버튼 접근 가능 이름 누락' },
  'link-name': { sev: 'critical', role: 'content', wcag: '2.4.4 (A)', kwcag: '2.4.4 링크 목적', en: 'Empty link text', ko: '링크 텍스트 누락' },
  'landmark-main': { sev: 'moderate', role: 'developer', wcag: '2.4.1 (A)', kwcag: '2.4.1 반복 영역 건너뛰기', en: 'Missing <main> landmark', ko: '<main> 랜드마크 누락' },
  'heading-h1': { sev: 'moderate', role: 'content', wcag: '2.4.6 (AA)', kwcag: '2.4.2 제목 제공', en: 'Missing <h1>', ko: '<h1> 대표 제목 누락' },
  'tabindex-positive': { sev: 'serious', role: 'developer', wcag: '2.4.3 (A)', kwcag: '2.1.2 초점 이동', en: 'Positive tabindex (>0)', ko: '양수 tabindex 사용' },
  'color-contrast': { sev: 'critical', role: 'designer', wcag: '1.4.3 (AA)', kwcag: '1.4.3 명도 대비', en: 'Low text color contrast', ko: '텍스트 명도 대비 부족' },
  'target-size': { sev: 'moderate', role: 'designer', wcag: '2.5.8 (AA)', kwcag: '2.1.3 컨트롤 크기', en: 'Target smaller than 24×24px', ko: '터치 타깃 24×24px 미만' }
};

const WEIGHT = { critical: 14, serious: 8, moderate: 4, minor: 2 };
let lang = (navigator.language || '').startsWith('ko') ? 'ko' : 'en';
let latestResult = null;
let highlighted = false;
let activeTabId = null;

function computeScore(findings) {
  const seen = {};
  let penalty = 0;
  for (const f of findings) {
    const meta = RULE_META[f.ruleId] || { sev: 'moderate' };
    seen[f.ruleId] = (seen[f.ruleId] || 0) + 1;
    const w = WEIGHT[meta.sev] || 4;
    if (seen[f.ruleId] === 1) penalty += w;
    else if (seen[f.ruleId] <= 4) penalty += Math.max(1, Math.round(w * 0.25));
  }
  return Math.max(0, Math.min(100, 100 - penalty));
}

function buildPrompt(res) {
  const isKo = lang === 'ko';
  const score = computeScore(res.findings);
  const lines = [
    isKo ? '# 웹 접근성 AI 컨설팅 및 수정 요청 (Chrome Extension 실측)' : '# Live Web Accessibility AI Consulting Request (Chrome Extension)',
    `- URL: ${res.url}`,
    `- Score: ${score}/100 (${res.findings.length} findings, live rendered DOM + computed contrast + target size)`,
    isKo
      ? '- 요청: 아래 실측 위반 항목을 WCAG 2.2 AA · KWCAG 2.2 · EAA · ADA 기준으로 우선순위화하고, Before/After 코드 패치와 수동 검증 항목을 제시해 주세요.'
      : '- Request: Prioritize these live-DOM violations by WCAG 2.2 AA / KWCAG 2.2 / EAA / ADA impact and provide Before/After code patches plus manual check steps.',
    ''
  ];
  for (const f of res.findings.slice(0, 30)) {
    const m = RULE_META[f.ruleId] || { sev: 'moderate', wcag: '-', kwcag: '-', en: f.ruleId, ko: f.ruleId };
    lines.push(`- [${m.sev.toUpperCase()}] ${isKo ? m.ko : m.en} (\`${f.ruleId}\` | WCAG ${m.wcag} | KWCAG ${m.kwcag}): \`${f.selector || ''}\` ${f.detail ? `(${f.detail})` : ''}`);
  }
  return lines.join('\n');
}

function render() {
  const isKo = lang === 'ko';
  document.getElementById('langToggle').textContent = isKo ? 'English' : '한국어';
  document.getElementById('copyPrompt').textContent = isKo ? 'AI 컨설팅 프롬프트 복사' : 'Copy AI Consulting Prompt';
  document.getElementById('toggleHighlight').textContent = highlighted
    ? (isKo ? '하이라이트 끄기' : 'Clear Highlight')
    : (isKo ? 'DOM 하이라이트' : 'Highlight DOM');

  if (!latestResult) return;
  const score = computeScore(latestResult.findings);
  document.getElementById('scoreVal').textContent = `${score}/100`;
  document.getElementById('scoreSub').textContent = isKo ? '실제 렌더링 DOM · 명도 대비 · 타깃 크기 실측' : 'Live DOM · Computed Contrast · Target Size';

  const grouped = new Map();
  for (const f of latestResult.findings) {
    if (!grouped.has(f.ruleId)) grouped.set(f.ruleId, []);
    grouped.get(f.ruleId).push(f);
  }
  document.getElementById('counts').textContent = isKo
    ? `총 ${latestResult.findings.length}건 (${grouped.size}개 규칙)`
    : `${latestResult.findings.length} findings (${grouped.size} rules)`;

  const list = document.getElementById('findingsList');
  list.innerHTML = '';
  if (!grouped.size) {
    list.innerHTML = `<div class="item">${isKo ? '✅ 자동 검출된 위반이 없습니다. AI 프롬프트로 수동 검토 체크리스트를 확인하세요.' : '✅ No automated issues detected. Copy the AI prompt for manual verification.'}</div>`;
    return;
  }
  for (const [ruleId, items] of grouped.entries()) {
    const m = RULE_META[ruleId] || { sev: 'moderate', role: 'developer', wcag: '-', kwcag: '-', en: ruleId, ko: ruleId };
    const div = document.createElement('div');
    div.className = `item ${m.sev}`;
    div.innerHTML = `<div class="item-title">[${m.sev.toUpperCase()}] ${isKo ? m.ko : m.en} (${items.length}x)</div>
      <div class="item-meta">WCAG ${m.wcag} · KWCAG ${m.kwcag} · ${m.role}${items[0].detail ? ` · ${items[0].detail}` : ''}</div>`;
    list.appendChild(div);
  }
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  activeTabId = tab.id;
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['audit-dom.js']
    });
    latestResult = result;
    render();
  } catch (err) {
    document.getElementById('scoreSub').textContent = `Cannot audit this page: ${err?.message || err}`;
  }
}

document.getElementById('langToggle').addEventListener('click', () => {
  lang = lang === 'ko' ? 'en' : 'ko';
  render();
});

document.getElementById('copyPrompt').addEventListener('click', async () => {
  if (!latestResult) return;
  await navigator.clipboard.writeText(buildPrompt(latestResult));
  document.getElementById('statusMsg').textContent = lang === 'ko'
    ? '✅ AI 컨설팅 프롬프트를 클립보드에 복사했습니다.'
    : '✅ Copied AI consulting prompt to clipboard.';
});

document.getElementById('toggleHighlight').addEventListener('click', async () => {
  if (!activeTabId) return;
  highlighted = !highlighted;
  await chrome.scripting.executeScript({
    target: { tabId: activeTabId },
    func: (enable) => window.__a11yAdvisorToggleHighlight?.(enable),
    args: [highlighted]
  });
  render();
});

init();
