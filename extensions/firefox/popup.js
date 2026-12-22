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

function buildReport(res) {
  const isKo = lang === 'ko';
  const score = computeScore(res.findings);
  const lines = [
    isKo ? '# 웹 접근성 점검 보고서' : '# Web accessibility report',
    `- URL: ${res.url}`,
    `- ${isKo ? '점검 시각' : 'Audited at'}: ${res.auditedAt}`,
    `- ${isKo ? '점수' : 'Score'}: ${score}/100 (${res.findings.length} ${isKo ? '건' : 'findings'})`,
    ''
  ];
  for (const f of res.findings) {
    const m = RULE_META[f.ruleId];
    lines.push(`- [${m.severity.toUpperCase()}] ${m.title[lang]} (\`${f.ruleId}\` | ${standardReferences(m.standards)}): \`${f.selector || ''}\` ${f.detail ? `(${f.detail})` : ''}`);
  }
  return lines.join('\n');
}

function render() {
  const isKo = lang === 'ko';
  document.documentElement.lang = lang;
  document.getElementById('langToggle').textContent = isKo ? 'English' : '한국어';
  document.getElementById('copyReport').textContent = isKo ? '보고서 복사' : 'Copy report';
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
  document.getElementById('version').textContent = 'v' + browser.runtime.getManifest().version;
  render();
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  activeTabId = tab.id;
  try {
    const [{ result }] = await browser.scripting.executeScript({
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

document.getElementById('copyReport').addEventListener('click', async () => {
  if (!latestResult) return;
  await navigator.clipboard.writeText(buildReport(latestResult));
  document.getElementById('statusMsg').textContent = lang === 'ko'
    ? '보고서를 클립보드에 복사했습니다.'
    : 'Report copied to clipboard.';
});

document.getElementById('toggleHighlight').addEventListener('click', async () => {
  if (!activeTabId) return;
  highlighted = !highlighted;
  await browser.scripting.executeScript({
    target: { tabId: activeTabId },
    func: (enable) => window.__a11yAdvisorToggleHighlight?.(enable),
    args: [highlighted]
  });
  render();
});

init();
