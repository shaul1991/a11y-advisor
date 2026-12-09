#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fetchPublicHtml } from '../src/core/fetch-safe.mjs';
import { auditHtml } from '../src/core/html-audit.mjs';
import { crawlSite } from '../src/core/crawl.mjs';
import { auditWithBrowser } from '../src/core/browser-audit.mjs';
import { describeAuditMode, generateConsultingPrompt, groupFindingsByRule, renderHtmlReport } from '../src/core/consulting.mjs';
import { generateCsvReport, generateKwcagChecklistHtml, generateVpatMarkdown } from '../src/core/compliance-reports.mjs';
import { compareAudits, formatPrComment } from '../src/core/compare.mjs';
import { sendWebhookNotification } from '../src/core/webhook.mjs';
import { listRulesByStandard, normalizeLang, pickText, STANDARDS } from '../src/core/standards.mjs';
import { startMcpServer } from '../src/mcp/server.mjs';
import { VERSION } from '../src/core/version.mjs';

const HELP = `a11y-advisor v${VERSION} — 100% Free MIT Web Accessibility Audit, Enterprise Reports & AI Consulting CLI + MCP

Usage:
  a11y-advisor check <url-or-file> [options]
  a11y-advisor compare <prev.json> <curr.json> [--json] [--markdown]
  a11y-advisor standards [wcag|kwcag|eaa|ada|jis]
  a11y-advisor mcp

Options:
  --lang <en|ko|ja|zh|es>  Output language (default: en)
  --standard <id>          Compliance focus: wcag | kwcag | eaa | ada | jis (default: wcag)
  --crawl                  Crawl same-origin pages (exit 1 for failed pages or zero pages audited)
  --max-pages <1-50>       Max pages for --crawl (default: 10)
  --browser                Use optional local Playwright for live DOM contrast & target-size checks
  --mobile                 Emulate a Pixel 7 in Chromium (requires --browser)
  --open-menu <css>        Audit on entry, then open this menu trigger and audit again
  --menu-visible <css>     Wait for this menu panel; defaults to the trigger's aria-controls
  --header "Key: Value"    Add custom HTTP header for authenticated pages (repeatable)
  --cookie "k=v; ..."      Add Cookie header for authenticated pages (initial origin only)
  --storage-state <path>   Playwright storageState JSON for authenticated --browser audits
  --json                   Print full JSON audit result
  --prompt                 Print copy-ready AI consulting prompt
  --html <path>            Write standalone white-label HTML consulting report
  --brand <name>           White-label brand name for HTML / KWCAG reports
  --product <name>         Product name for VPAT / KWCAG reports
  --vendor <name>          Vendor/organization name for VPAT report
  --vpat <path>            Write VPAT 2.5 (ACR) Markdown draft
  --kwcag-report <path>    Write Korean WA (KWCAG 2.2) pre-certification checklist HTML
  --csv <path>             Write UTF-8 BOM CSV report (Excel-ready)
  --pr-comment <path>      Write GitHub PR Markdown comment body
  --baseline <prev.json>   Compare current audit against previous JSON report
  --webhook <url>          Send summary/regression alert to Slack / Discord / generic webhook
  --min-score <0-100>      CI gate: exit 1 if score is below threshold
  --fail-on <severity>     CI gate: exit 1 on finding >= severity (critical|serious|moderate|minor)
  -h, --help               Show this help
`;

const SEV_ORDER = { critical: 4, serious: 3, moderate: 2, minor: 1 };

const SWITCHES = new Set(['help', 'json', 'prompt', 'crawl', 'browser', 'mobile', 'markdown']);
const VALUE_OPTIONS = new Set([
  'lang', 'standard', 'max-pages', 'header', 'cookie', 'storage-state', 'html', 'brand',
  'product', 'vendor', 'vpat', 'kwcag-report', 'csv', 'pr-comment', 'baseline', 'webhook',
  'min-score', 'fail-on', 'open-menu', 'menu-visible'
]);

function parseArgs(argv) {
  const positional = [];
  const flags = { headers: {} };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (token === '-h') {
      flags.help = true;
      continue;
    }
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const key = token.slice(2);
    if (SWITCHES.has(key)) {
      flags[key] = true;
      continue;
    }
    if (!VALUE_OPTIONS.has(key)) throw new Error(`Unknown option: ${token}`);
    const value = argv[++i];
    if (value === undefined || value.startsWith('--')) throw new Error(`${token} requires a value`);

    if (key === 'min-score') {
      const score = Number(value);
      if (!value.trim() || !Number.isFinite(score) || score < 0 || score > 100) {
        throw new Error('--min-score must be a number from 0 to 100');
      }
      flags[key] = score;
    } else if (key === 'fail-on') {
      const severity = value.toLowerCase();
      if (!Object.hasOwn(SEV_ORDER, severity)) {
        throw new Error('--fail-on must be critical, serious, moderate, or minor');
      }
      flags[key] = severity;
    } else if ((key === 'open-menu' || key === 'menu-visible') && !value.trim()) {
      throw new Error(`${token} requires a nonempty CSS selector`);
    } else if (key === 'header') {
      const sep = value.indexOf(':');
      if (sep > 0) flags.headers[value.slice(0, sep).trim()] = value.slice(sep + 1).trim();
    } else {
      flags[key] = value;
    }
  }
  if (flags.mobile || flags['open-menu'] || flags['menu-visible']) {
    const cmd = positional[0] || '';
    const checkCommand = cmd === 'check' || /^https?:\/\//i.test(cmd);
    if (!flags.browser || flags.crawl || !checkCommand) {
      throw new Error('--mobile, --open-menu and --menu-visible require a single URL check with --browser');
    }
    if (flags['menu-visible'] && !flags['open-menu']) throw new Error('--menu-visible requires --open-menu');
  }
  return { positional, flags };
}

function applyCiGates(score, findings, flags) {
  const minScore = flags['min-score'];
  if (minScore !== undefined && score < minScore) {
    console.error(`CI Gate failed: score ${score} < min-score ${minScore}`);
    process.exitCode = 1;
  }
  const severity = flags['fail-on'];
  if (severity && findings.some(finding => SEV_ORDER[finding.severity] >= SEV_ORDER[severity])) {
    console.error(`CI Gate failed: found violation with severity >= ${severity}`);
    process.exitCode = 1;
  }
}

function formatTerminalSummary(result, { lang = 'en', standard = 'wcag', comparison = null } = {}) {
  const l = normalizeLang(lang);
  const grouped = groupFindingsByRule(result.findings);
  const deltaStr = comparison ? ` (${comparison.scoreDelta >= 0 ? '+' : ''}${comparison.scoreDelta} vs baseline)` : '';
  const lines = [
    `a11y-advisor v${result.version} (${describeAuditMode(result)})`,
    `Target: ${result.url || '(local HTML)'}`,
    `Score: ${result.summary.score}/100 (Grade ${result.summary.grade})${deltaStr} | Critical: ${result.summary.bySeverity.critical} · Serious: ${result.summary.bySeverity.serious} · Moderate: ${result.summary.bySeverity.moderate} · Minor: ${result.summary.bySeverity.minor}`,
    `By Role: developer ${result.summary.byRole.developer} · designer ${result.summary.byRole.designer} · content ${result.summary.byRole.content}`,
    ''
  ];
  if (result.initialAudit) {
    const initial = result.initialAudit.summary;
    lines.push(`Initial page: ${initial.score}/100, ${initial.totalFindings} findings. Menu open: ${result.summary.score}/100, ${result.summary.totalFindings} findings.`, '');
  }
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
  lines.push('💡 Add --prompt for AI fixes, --vpat for VPAT 2.5 draft, or --kwcag-report for Korean WA checklist.');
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

async function runCompare(prevPath, currPath, flags) {
  if (!prevPath || !currPath) {
    console.error('Usage: a11y-advisor compare <prev.json> <curr.json> [--json] [--markdown]');
    process.exitCode = 2;
    return;
  }
  const prev = JSON.parse(await fs.readFile(path.resolve(prevPath), 'utf8'));
  const curr = JSON.parse(await fs.readFile(path.resolve(currPath), 'utf8'));
  const cmp = compareAudits(prev, curr);
  if (flags.json) {
    console.log(JSON.stringify(cmp, null, 2));
  } else if (flags.markdown) {
    console.log(formatPrComment(curr, { comparison: cmp, lang: normalizeLang(flags.lang), standard: flags.standard || 'wcag' }));
  } else {
    console.log(`a11y-advisor compare: ${cmp.status.toUpperCase()} (${cmp.previous.score} -> ${cmp.current.score}, delta ${cmp.scoreDelta >= 0 ? '+' : ''}${cmp.scoreDelta})`);
    console.log(`Regressions: ${cmp.regressions.length} | Resolved: ${cmp.resolved.length} | Unchanged: ${cmp.unchanged.length}`);
    for (const r of cmp.regressions) console.log(`  + [REGRESSION] ${r.ruleId}: ${r.before} -> ${r.after}`);
    for (const r of cmp.resolved) console.log(`  - [RESOLVED]   ${r.ruleId}: ${r.before} -> ${r.after}`);
  }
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
    const authOrigin = new URL(target).origin;
    const auth = { headers: flags.headers, cookie: flags.cookie };
    const crawlRes = await crawlSite(target, {
      maxPages: Number(flags['max-pages']) || 10,
      fetchFn: (url) => fetchPublicHtml(url, new URL(url).origin === authOrigin ? auth : {})
    });
    if (flags.json) console.log(JSON.stringify(crawlRes, null, 2));
    else console.log(formatCrawlSummary(crawlRes));
    const { pagesAudited, pagesFailed, averageScore } = crawlRes.summary;
    if (!pagesAudited || pagesFailed) {
      console.error(`Incomplete crawl: ${pagesAudited} page(s) audited, ${pagesFailed} failed.`);
      process.exitCode = 1;
    }
    applyCiGates(averageScore, crawlRes.commonIssues, flags);
    return;
  }

  let result;
  if (flags.browser) {
    if (flags.cookie !== undefined) {
      console.error('Error: use --storage-state for cookies with --browser.');
      process.exitCode = 2;
      return;
    }
    if (!/^https?:\/\//i.test(target)) {
      console.error('Error: --browser requires an http(s) URL.');
      process.exitCode = 2;
      return;
    }
    result = await auditWithBrowser(target, {
      storageState: flags['storage-state'] ? path.resolve(flags['storage-state']) : null,
      headers: flags.headers,
      mobile: flags.mobile,
      openMenu: flags['open-menu'],
      menuVisible: flags['menu-visible']
    });
  } else {
    let html;
    let sourceLabel = target;
    if (/^https?:\/\//i.test(target)) {
      const fetched = await fetchPublicHtml(target, { headers: flags.headers, cookie: flags.cookie || null });
      html = fetched.html;
      sourceLabel = fetched.finalUrl;
    } else {
      const resolved = path.resolve(target);
      html = await fs.readFile(resolved, 'utf8');
      sourceLabel = resolved;
    }
    result = auditHtml(html, { url: sourceLabel, mode: 'static' });
  }

  let comparison = null;
  if (flags.baseline) {
    const prev = JSON.parse(await fs.readFile(path.resolve(flags.baseline), 'utf8'));
    comparison = compareAudits(prev, result);
  }

  const brandName = flags.brand || 'a11y-advisor';
  const productName = flags.product || result.url || 'Web Application';

  if (flags.html) {
    const reportPath = path.resolve(flags.html);
    await fs.writeFile(reportPath, renderHtmlReport(result, { lang, standard, brandName }), 'utf8');
    console.error(`Wrote HTML consulting report: ${reportPath}`);
  }
  if (flags.vpat) {
    const vpatPath = path.resolve(flags.vpat);
    await fs.writeFile(vpatPath, generateVpatMarkdown(result, { productName, vendor: flags.vendor || brandName }), 'utf8');
    console.error(`Wrote VPAT 2.5 draft: ${vpatPath}`);
  }
  if (flags['kwcag-report']) {
    const kwcagPath = path.resolve(flags['kwcag-report']);
    await fs.writeFile(kwcagPath, generateKwcagChecklistHtml(result, { productName, brandName }), 'utf8');
    console.error(`Wrote KWCAG 2.2 checklist: ${kwcagPath}`);
  }
  if (flags.csv) {
    const csvPath = path.resolve(flags.csv);
    await fs.writeFile(csvPath, generateCsvReport(result, { lang }), 'utf8');
    console.error(`Wrote CSV report: ${csvPath}`);
  }
  if (flags['pr-comment']) {
    const prPath = path.resolve(flags['pr-comment']);
    await fs.writeFile(prPath, formatPrComment(result, { comparison, lang, standard }), 'utf8');
    console.error(`Wrote PR comment markdown: ${prPath}`);
  }
  if (flags.webhook) {
    const delivery = await sendWebhookNotification(flags.webhook, result, { comparison });
    console.error(`Webhook delivered (HTTP ${delivery.status})`);
  }

  if (flags.json) {
    console.log(JSON.stringify(comparison ? { ...result, comparison } : result, null, 2));
  } else if (flags.prompt) {
    console.log(generateConsultingPrompt(result, { lang, standard }));
  } else {
    console.log(formatTerminalSummary(result, { lang, standard, comparison }));
  }

  applyCiGates(result.summary.score, result.findings, flags);
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 2;
    return;
  }
  const { positional, flags } = args;
  const cmd = positional[0];

  if (flags.help || !cmd) {
    console.log(HELP);
    return;
  }

  if (cmd === 'mcp') {
    startMcpServer();
    return;
  }

  if (cmd === 'compare') {
    await runCompare(positional[1], positional[2], flags);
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
