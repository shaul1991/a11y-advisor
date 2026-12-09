import { fetchPublicHtml } from './fetch-safe.mjs';
import { auditHtml } from './html-audit.mjs';
import { RULES } from './standards.mjs';
import { VERSION } from './version.mjs';

const SKIP_EXT_RE = /\.(png|jpe?g|gif|webp|svg|ico|pdf|zip|gz|tar|mp4|webm|mp3|woff2?|ttf|css|js|json|xml)$/i;

export function extractSameOriginLinks(html, baseUrl) {
  const base = new URL(baseUrl);
  const found = new Set();
  const re = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
  let m;
  while ((m = re.exec(html))) {
    const raw = (m[1] || m[2] || '').trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) continue;
    try {
      const resolved = new URL(raw, base);
      if (resolved.origin !== base.origin) continue;
      if (SKIP_EXT_RE.test(resolved.pathname)) continue;
      resolved.hash = '';
      found.add(resolved.href);
    } catch {
      // ignore malformed href
    }
  }
  return [...found];
}

export async function crawlSite(startUrl, { maxPages = 10, fetchFn = fetchPublicHtml } = {}) {
  const limit = Math.max(1, Math.min(50, Number(maxPages) || 10));
  const visited = new Set();
  const queue = [startUrl];
  const pages = [];
  const errors = [];
  const rulePageCounts = new Map();

  while (queue.length && visited.size < limit) {
    const nextUrl = queue.shift();
    if (visited.has(nextUrl)) continue;
    visited.add(nextUrl);

    try {
      const fetched = await fetchFn(nextUrl);
      const finalUrl = fetched.finalUrl || nextUrl;
      visited.add(finalUrl);
      if (fetched.status < 200 || fetched.status >= 300) throw new Error(`HTTP ${fetched.status}`);
      if (fetched.contentType && !/text\/html|application\/xhtml/i.test(fetched.contentType)) {
        continue;
      }
      if (fetched.truncated) throw new Error('HTML exceeded the audit size limit');
      const audit = auditHtml(fetched.html, { url: finalUrl, mode: 'static-crawl' });
      pages.push({
        url: finalUrl,
        httpStatus: fetched.status,
        score: audit.summary.score,
        grade: audit.summary.grade,
        totalFindings: audit.summary.totalFindings,
        bySeverity: audit.summary.bySeverity,
        findings: audit.findings
      });

      const pageRuleSet = new Set(audit.findings.map((f) => f.ruleId));
      for (const ruleId of pageRuleSet) {
        rulePageCounts.set(ruleId, (rulePageCounts.get(ruleId) || 0) + 1);
      }

      if (visited.size < limit) {
        const links = extractSameOriginLinks(fetched.html, finalUrl);
        for (const link of links) {
          if (!visited.has(link) && queue.length + visited.size < limit * 3) {
            queue.push(link);
          }
        }
      }
    } catch (err) {
      errors.push({ url: nextUrl, error: err?.message || String(err) });
    }
  }

  const avgScore = pages.length
    ? Math.round(pages.reduce((sum, p) => sum + p.score, 0) / pages.length)
    : 0;
  const grade = avgScore >= 90 ? 'A' : avgScore >= 75 ? 'B' : avgScore >= 60 ? 'C' : avgScore >= 40 ? 'D' : 'F';

  // Common site-wide issues sorted by how many pages they affect
  const commonIssues = [...rulePageCounts.entries()]
    .map(([ruleId, affectedPages]) => ({
      ruleId,
      affectedPages,
      ratio: pages.length ? Number((affectedPages / pages.length).toFixed(2)) : 0,
      severity: RULES[ruleId]?.severity || 'moderate',
      role: RULES[ruleId]?.role || 'developer',
      standards: RULES[ruleId]?.standards || {}
    }))
    .sort((a, b) => b.affectedPages - a.affectedPages);

  return {
    tool: 'a11y-advisor',
    version: VERSION,
    mode: 'site-crawl',
    startUrl,
    auditedAt: new Date().toISOString(),
    summary: {
      pagesAudited: pages.length,
      pagesFailed: errors.length,
      averageScore: avgScore,
      grade,
      totalFindings: pages.reduce((sum, p) => sum + p.totalFindings, 0),
      uniqueRulesViolated: rulePageCounts.size
    },
    commonIssues,
    pages,
    errors
  };
}
