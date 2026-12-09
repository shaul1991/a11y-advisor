#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fetchPublicHtml } from '../src/core/fetch-safe.mjs';
import { auditHtml } from '../src/core/html-audit.mjs';
import { crawlSite } from '../src/core/crawl.mjs';
import { auditWithBrowser } from '../src/core/browser-audit.mjs';
import { generateConsultingPrompt, groupFindingsByRule, renderHtmlReport } from '../src/core/consulting.mjs';
import { listRulesByStandard, normalizeLang, pickText, STANDARDS } from '../src/core/standards.mjs';
import { startMcpServer } from '../src/mcp/server.mjs';

const HELP = `a11y-advisor v0.2.0 — Zero-key Web Accessibility Audit & AI Consulting CLI + MCP

Usage:
  a11y-advisor check <url-or-file> [options]
  a11y-advisor standards [wcag|kwcag|eaa|ada|jis]
  a11y-advisor mcp

Options:
  --lang <en|ko|ja|zh|es>  Output language (default: en)
  --standard <id>          Compliance focus: wcag | kwcag | eaa | ada | jis (default: wcag)
  --crawl                  Crawl same-origin pages from the start URL
  --max-pages <1-50>       Max pages for --crawl (default: 10)
  --browser                Use optional local Playwright for live DOM contrast & target-size checks
  --json                   Print full JSON audit result
  --prompt                 Print copy-ready AI consulting prompt
  --html <path>            Write standalone HTML consulting report to file
  --min-score <0-100>      CI gate: exit 1 if score is below threshold
  --fail-on <severity>     CI gate: exit 1 on finding >= severity (critical|serious|moderate|minor)
  -h, --help               Show this help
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
    else if (token === '--crawl') flags.crawl = true;
    else if (token === '--browser') flags.browser = true;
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
  const l = normalizeLang(lang);
  const grouped = groupFindingsByRule(result.findings);
  const lines = [
    `a11y-advisor v${result.version} (${result.mode})`,
    `Target: ${result.url || '(local HTML)'}`,
    `Score: ${result.summary.score}/100 (Grade ${result.summary.grade}) | Critical: ${result.summary.bySeverity.critical} · Serious: ${result.summary.bySeverity.serious} · Moderate: ${result.summary.bySeverity.moderate} · Minor: ${result.summary.bySeverity.minor}`,
    `By Role: developer ${result.summary.byRole.developer} · designer ${result.summary.byRole.designer} · content ${result.summary.byRole.content}`,
    ''
  ];
  if (!grouped.length) {
    lines.push('✅ No automated accessibility violations found.');
  } else {
    for (const g of grouped) {
      const title = pickText(g.rule?.title, l) || g.ruleId;
      const fix = pickText(g.rule?.fix, l) || '';
      const stdRef = g.standards[standard] || g.standards.wcag;
      lines.push(`[${g.severity.toUpperCase()}] ${title} (${g.ruleId}, ${g.items.length}x)`);
      lines.push(`  Role: ${g.role} | ${standard.toUpperCase()}: ${stdRef} | WCAG: ${g.standards.wcag}`);
      lines.push(`  Fix: ${fix}`);
    }
  }
  lines.push('');
  lines.push('💡 Add --prompt to print a copy-ready AI consulting prompt for Claude / Codex / Cursor.');
  return lines.join('\n');
}

function formatCrawlSummary(crawlResult) {
  const lines = [
    `a11y-advisor v${crawlResult.version} (site-crawl)`,
    `Start URL: ${crawlResult.startUrl}`,
    `Pages Audited: ${crawlResult.summary.pagesAudited} (failed: ${crawlResult.summary.pagesFailed}) | Average Score: ${crawlResult.summary.averageScore}/100 (Grade ${crawlResult.summary.grade})`,
    ''
  ];
  if (crawlResult.commonIssues.length) {
    lines.push('Top Site-Wide Repeated Violations:');
    for (const c of crawlResult.commonIssues.slice(0, 10)) {
      lines.push(`  [${c.severity.toUpperCase()}] ${c.ruleId} — ${c.affectedPages}/${crawlResult.summary.pagesAudited} pages (${Math.round(c.ratio * 100)}%) | WCAG ${c.standards.wcag}`);
    }
    lines.push('');
  }
  lines.push('Per-Page Scores:');
  for (const p of crawlResult.pages) {
    lines.push(`  ${p.score}/100 (${p.grade}) · ${p.totalFindings} findings · ${p.url}`);
  }
  return lines.join('\n');
}

async function runCheck(target, flags) {
  if (!target) {
    console.error('Error: Please provide a URL or local HTML file path.');
    process.exitCode = 2;
    return;
  }
  const lang = normalizeLang(flags.lang);
  const standard = STANDARDS[flags.standard] ? flags.standard : 'wcag';

  if (flags.crawl) {
    if (!/^https?:\/\//i.test(target)) {
      console.error('Error: --crawl requires an http(s) URL.');
      process.exitCode = 2;
      return;
    }
    const crawlRes = await crawlSite(target, { maxPages: Number(flags['max-pages']) || 10 });
    if (flags.json) console.log(JSON.stringify(crawlRes, null, 2));
    else console.log(formatCrawlSummary(crawlRes));
    if (flags['min-score'] !== undefined && crawlRes.summary.averageScore < Number(flags['min-score'])) {
      console.error(`CI Gate failed: average score ${crawlRes.summary.averageScore} < min-score ${flags['min-score']}`);
      process.exitCode = 1;
    }
    return;
  }

  let result;
  if (flags.browser) {
    if (!/^https?:\/\//i.test(target)) {
      console.error('Error: --browser requires an http(s) URL.');
      process.exitCode = 2;
      return;
    }
    result = await auditWithBrowser(target);
  } else {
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
    result = auditHtml(html, { url: sourceLabel, mode: 'static' });
  }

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
