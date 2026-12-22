import { RULE_META, WEIGHT } from './rule-meta.js';

let lang = (navigator.language || '').startsWith('ko') ? 'ko' : 'en';
let latestResult = null;
let highlighted = false;
let activeTabId = null;

function computeScore(findings) {
  const seen = {};
  let penalty = 0;
  for (const f of findings) {
    const meta = RULE_META[f.ruleId];
    seen[f.ruleId] = (seen[f.ruleId] || 0) + 1;
    const w = WEIGHT[meta.severity] || 4;
    if (seen[f.ruleId] === 1) penalty += w;
    else if (seen[f.ruleId] <= 4) penalty += Math.max(1, Math.round(w * 0.25));
  }
  return Math.max(0, Math.min(100, 100 - penalty));
}

function standardReferences({ wcag, kwcag, eaa, ada, jis }) {
  return ['WCAG ' + wcag, 'KWCAG ' + kwcag, eaa, 'ADA: ' + ada, 'JIS ' + jis].join(' · ');
}

function buildPrompt(res) {
  const isKo = lang === 'ko';
  const score = computeScore(res.findings);
  const lines = [
    isKo ? '# 웹 접근성 AI 컨설팅 및 수정 요청 (Chrome Extension 실측)' : '# Live Web Accessibility AI Consulting Request (Chrome Extension)',
    `- URL: ${res.url}`,
    `- Score: ${score}/100 (${res.findings.length} findings, live rendered DOM + computed contrast + target size)`,
    isKo
      ? '- 요청: 아래 자동 점검 결과를 WCAG 2.2 AA · KWCAG 2.2 · EAA · ADA · JIS 기준으로 우선순위화하고, Before/After 코드 패치와 수동 검증 항목을 제시해 주세요.'
      : '- Request: Review these live-DOM findings by WCAG 2.2 AA / KWCAG 2.2 / EAA / ADA / JIS references and provide Before/After code patches plus manual check steps.',
    ''
  ];
  for (const f of res.findings.slice(0, 30)) {
    const m = RULE_META[f.ruleId];
    lines.push(`- [${m.severity.toUpperCase()}] ${m.title[lang]} (\`${f.ruleId}\` | ${standardReferences(m.standards)}): \`${f.selector || ''}\` ${f.detail ? `(${f.detail})` : ''}`);
  }
  return lines.join('\n');
}

function render() {
  const isKo = lang === 'ko';
  document.documentElement.lang = lang;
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
  list.replaceChildren();
  if (!grouped.size) {
    const empty = document.createElement('div');
    empty.className = 'item';
    empty.textContent = isKo ? '자동 점검에서 발견된 항목이 없습니다. 키보드와 스크린리더로도 확인하세요.' : 'No automated findings. Check keyboard and screen reader behavior manually.';
    list.appendChild(empty);
    return;
  }
  for (const [ruleId, items] of grouped.entries()) {
    const m = RULE_META[ruleId];
    const div = document.createElement('div');
    div.className = 'item ' + m.severity;
    const title = document.createElement('div');
    title.className = 'item-title';
    title.textContent = '[' + m.severity.toUpperCase() + '] ' + m.title[lang] + ' (' + items.length + 'x)';
    const meta = document.createElement('div');
    meta.className = 'item-meta';
    meta.textContent = [standardReferences(m.standards), m.role, items[0].detail].filter(Boolean).join(' · ');
    div.append(title, meta);
    list.appendChild(div);
  }
}

async function init() {
  document.getElementById('version').textContent = 'v' + chrome.runtime.getManifest().version;
  render();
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
