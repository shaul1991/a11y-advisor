#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fetchPublicHtml } from '../src/core/fetch-safe.mjs';
import { auditHtml } from '../src/core/html-audit.mjs';
import { generateConsultingPrompt, groupFindingsByRule, renderHtmlReport } from '../src/core/consulting.mjs';
import { listRulesByStandard, STANDARDS } from '../src/core/standards.mjs';
import { startMcpServer } from '../src/mcp/server.mjs';

const HELP = `a11y-advisor v0.1.0 — Zero-key Web Accessibility Audit & AI Consulting CLI + MCP

Usage:
  a11y-advisor check <url-or-file> [options]
  a11y-advisor standards [wcag|kwcag|eaa|ada|jis]
  a11y-advisor mcp

Options:
  --lang <en|ko>         Output language (default: en)
  --standard <id>        Compliance focus: wcag | kwcag | eaa | ada | jis (default: wcag)
  --json                 Print full JSON audit result
  --prompt               Print copy-ready AI consulting prompt
  --html <path>          Write standalone HTML consulting report to file
  --min-score <0-100>    CI gate: exit 1 if score is below threshold
  --fail-on <severity>   CI gate: exit 1 on finding >= severity (critical|serious|moderate|minor)
  -h, --help             Show this help
`;

const SEV_ORDER = { critical: 4, serious: 3, moderate: 2, minor: 1 };

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '-h' || token === '--help') flags.help = true;
    else if (token === '--json') flags.json = true;
    else if (token === '--prompt') flags.prompt = true;
    else if (token.startsWith('--') && i + 1 < argv.length) {
      flags[token.slice(2)] = argv[i + 1];
      i += 1;
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function formatTerminalSummary(result, { lang = 'en', standard = 'wcag' } = {}) {
  const isKo = lang === 'ko';
  const grouped = groupFindingsByRule(result.findings);
  const lines = [];
  lines.push(`a11y-advisor v${result.version} (${result.mode})`);
  lines.push(`${isKo ? '대상' : 'Target'}: ${result.url || '(local HTML)'}`);
  lines.push(`${isKo ? '점수' : 'Score'}: ${result.summary.score}/100 (Grade ${result.summary.grade}) | Critical: ${result.summary.bySeverity.critical} · Serious: ${result.summary.bySeverity.serious} · Moderate: ${result.summary.bySeverity.moderate} · Minor: ${result.summary.bySeverity.minor}`);
  lines.push(`${isKo ? '역할별' : 'By Role'}: developer ${result.summary.byRole.developer} · designer ${result.summary.byRole.designer} · content ${result.summary.byRole.content}`);
  lines.push('');
  if (!grouped.length) {
    lines.push(isKo ? '✅ 자동 검출된 접근성 위반이 없습니다.' : '✅ No automated accessibility violations found.');
  } else {
    for (const g of grouped) {
      const title = g.rule?.title?.[isKo ? 'ko' : 'en'] || g.ruleId;
      const stdRef = g.standards[standard] || g.standards.wcag;
      lines.push(`[${g.severity.toUpperCase()}] ${title} (${g.ruleId}, ${g.items.length}x)`);
      lines.push(`  Role: ${g.role} | ${standard.toUpperCase()}: ${stdRef} | WCAG: ${g.standards.wcag}`);
      lines.push(`  Fix: ${g.rule?.fix?.[isKo ? 'ko' : 'en'] || ''}`);
    }
  }
  lines.push('');
  lines.push(isKo
    ? '💡 AI 수정 컨설팅 프롬프트를 출력하려면 --prompt 옵션을 추가하세요.'
    : '💡 Add --prompt to print a copy-ready AI consulting prompt for Claude / Codex / Cursor.');
  return lines.join('\n');
}

async function runCheck(target, flags) {
  if (!target) {
    console.error('Error: Please provide a URL or local HTML file path.');
    process.exitCode = 2;
    return;
  }
  const lang = flags.lang === 'ko' ? 'ko' : 'en';
  const standard = STANDARDS[flags.standard] ? flags.standard : 'wcag';

  let html;
  let sourceLabel = target;
  if (/^https?:\/\//i.test(target)) {
    const fetched = await fetchPublicHtml(target);
    html = fetched.html;
    sourceLabel = fetched.finalUrl;
  } else {
    const resolved = path.resolve(target);
    html = await fs.readFile(resolved, 'utf8');
    sourceLabel = resolved;
  }

  const result = auditHtml(html, { url: sourceLabel, mode: 'static' });

  if (flags.html) {
    const reportPath = path.resolve(flags.html);
    await fs.writeFile(reportPath, renderHtmlReport(result, { lang, standard }), 'utf8');
    console.error(`Wrote HTML consulting report: ${reportPath}`);
  }

  if (flags.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (flags.prompt) {
    console.log(generateConsultingPrompt(result, { lang, standard }));
  } else {
    console.log(formatTerminalSummary(result, { lang, standard }));
  }

  // CI Gate checks
  if (flags['min-score'] !== undefined) {
    const minScore = Number(flags['min-score']);
    if (!Number.isNaN(minScore) && result.summary.score < minScore) {
      console.error(`CI Gate failed: score ${result.summary.score} < min-score ${minScore}`);
      process.exitCode = 1;
    }
  }
  if (flags['fail-on']) {
    const threshold = SEV_ORDER[flags['fail-on'].toLowerCase()];
    if (threshold) {
      const triggered = result.findings.some((f) => (SEV_ORDER[f.severity] || 0) >= threshold);
      if (triggered) {
        console.error(`CI Gate failed: found violation with severity >= ${flags['fail-on']}`);
        process.exitCode = 1;
      }
    }
  }
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];

  if (flags.help || !cmd) {
    console.log(HELP);
    return;
  }

  if (cmd === 'mcp') {
    startMcpServer();
    return;
  }

  if (cmd === 'standards') {
    const std = STANDARDS[positional[1]] ? positional[1] : 'wcag';
    console.log(JSON.stringify({ standard: STANDARDS[std], rules: listRulesByStandard(std) }, null, 2));
    return;
  }

  if (cmd === 'check') {
    await runCheck(positional[1], flags);
    return;
  }

  // Shorthand: a11y-advisor https://example.com
  if (/^https?:\/\//i.test(cmd) || cmd.endsWith('.html') || cmd.endsWith('.htm')) {
    await runCheck(cmd, flags);
    return;
  }

  console.error(`Unknown command: ${cmd}\n`);
  console.log(HELP);
  process.exitCode = 2;
}

main().catch((err) => {
  console.error(`Error: ${err?.message || err}`);
  process.exitCode = 1;
});
