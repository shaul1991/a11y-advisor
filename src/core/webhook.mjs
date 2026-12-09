import { validatePublicUrl } from './fetch-safe.mjs';

export async function sendWebhookNotification(webhookUrl, auditResult, { comparison = null } = {}) {
  const safeUrl = await validatePublicUrl(webhookUrl);
  const s = auditResult.summary;
  const deltaText = comparison ? ` (${comparison.scoreDelta >= 0 ? '+' : ''}${comparison.scoreDelta} vs previous)` : '';
  const summaryLine = `a11y-advisor: ${auditResult.url || '(local HTML)'} — ${s.score}/100 (Grade ${s.grade})${deltaText} | Critical: ${s.bySeverity.critical}, Serious: ${s.bySeverity.serious}, Moderate: ${s.bySeverity.moderate}, Minor: ${s.bySeverity.minor}`;

  const isDiscord = /discord\.com\/api\/webhooks|discordapp\.com\/api\/webhooks/i.test(safeUrl);
  const payload = isDiscord
    ? { content: summaryLine }
    : {
        text: summaryLine,
        a11yAdvisor: {
          version: auditResult.version,
          url: auditResult.url,
          score: s.score,
          grade: s.grade,
          bySeverity: s.bySeverity,
          comparison: comparison ? { status: comparison.status, scoreDelta: comparison.scoreDelta } : null
        }
      };

  const res = await fetch(safeUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error(`Webhook delivery failed with HTTP ${res.status}`);
  }
  return { status: res.status, delivered: true };
}
