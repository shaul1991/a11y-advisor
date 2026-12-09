import { VERSION } from '../core/version.mjs';
import { fetchPublicHtml } from '../core/fetch-safe.mjs';
import { auditHtml } from '../core/html-audit.mjs';
import { crawlSite } from '../core/crawl.mjs';
import { generateConsultingPrompt } from '../core/consulting.mjs';
import { generateVpatMarkdown } from '../core/compliance-reports.mjs';
import { compareAudits } from '../core/compare.mjs';
import { listRulesByStandard, normalizeLang, STANDARDS, SUPPORTED_LANGS } from '../core/standards.mjs';

const SERVER_INFO = {
  name: 'a11y-advisor',
  version: VERSION
};

const TOOLS = [
  {
    name: 'audit_url',
    description: 'Fetch a public URL (with SSRF protection) and run a deterministic WCAG 2.2 / KWCAG 2.2 / EAA / ADA / JIS accessibility audit with role-based findings and optional AI consulting prompt.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Public http(s) URL to audit.' },
        lang: { type: 'string', enum: SUPPORTED_LANGS, default: 'en' },
        standard: { type: 'string', enum: ['wcag', 'kwcag', 'eaa', 'ada', 'jis'], default: 'wcag' },
        includePrompt: { type: 'boolean', default: true }
      },
      required: ['url']
    }
  },
  {
    name: 'crawl_site',
    description: 'Crawl up to N same-origin pages starting from a public URL and aggregate site-wide accessibility scores and repeated violations.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Starting public http(s) URL.' },
        maxPages: { type: 'integer', minimum: 1, maximum: 50, default: 10 }
      },
      required: ['url']
    }
  },
  {
    name: 'audit_html',
    description: 'Audit an HTML or rendered component snippet directly without network access. Returns structured findings mapped to WCAG 2.2, KWCAG 2.2, EAA, ADA, and JIS X 8341-3.',
    inputSchema: {
      type: 'object',
      properties: {
        html: { type: 'string', description: 'Raw HTML document or fragment to audit.' },
        lang: { type: 'string', enum: SUPPORTED_LANGS, default: 'en' },
        standard: { type: 'string', enum: ['wcag', 'kwcag', 'eaa', 'ada', 'jis'], default: 'wcag' },
        includePrompt: { type: 'boolean', default: true }
      },
      required: ['html']
    }
  },
  {
    name: 'get_standard_mapping',
    description: 'List all 26 accessibility rules and their mappings across WCAG 2.2, KWCAG 2.2, EAA (EN 301 549), US ADA, and JIS X 8341-3.',
    inputSchema: {
      type: 'object',
      properties: {
        standard: { type: 'string', enum: ['wcag', 'kwcag', 'eaa', 'ada', 'jis'], default: 'wcag' }
      }
    }
  },
  {
    name: 'generate_vpat',
    description: 'Audit a public URL or HTML snippet and generate a free VPAT 2.5 (ACR) Markdown conformance draft mapped to WCAG 2.2 and EN 301 549 (EAA).',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string' },
        html: { type: 'string' },
        productName: { type: 'string', default: 'Web Application' },
        vendor: { type: 'string', default: 'Organization' }
      }
    }
  },
  {
    name: 'compare_audits',
    description: 'Compare two audit JSON objects (previous vs current) to detect accessibility score changes, regressions, and resolved violations.',
    inputSchema: {
      type: 'object',
      properties: {
        previous: { type: 'object' },
        current: { type: 'object' }
      },
      required: ['previous', 'current']
    }
  }
];

async function handleToolCall(name, args = {}) {
  const lang = normalizeLang(args.lang);
  const standard = STANDARDS[args.standard] ? args.standard : 'wcag';

  if (name === 'audit_url') {
    if (!args.url || typeof args.url !== 'string') {
      throw new Error('Missing required parameter: url');
    }
    const fetched = await fetchPublicHtml(args.url);
    const result = auditHtml(fetched.html, { url: fetched.finalUrl, mode: 'static' });
    const payload = {
      httpStatus: fetched.status,
      truncated: fetched.truncated,
      audit: result,
      consultingPrompt: args.includePrompt !== false ? generateConsultingPrompt(result, { lang, standard }) : undefined
    };
    return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  }

  if (name === 'crawl_site') {
    if (!args.url || typeof args.url !== 'string') {
      throw new Error('Missing required parameter: url');
    }
    const result = await crawlSite(args.url, { maxPages: args.maxPages || 10 });
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  }

  if (name === 'audit_html') {
    if (typeof args.html !== 'string') {
      throw new Error('Missing required parameter: html');
    }
    const result = auditHtml(args.html, { url: null, mode: 'static' });
    const payload = {
      audit: result,
      consultingPrompt: args.includePrompt !== false ? generateConsultingPrompt(result, { lang, standard }) : undefined
    };
    return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  }

  if (name === 'get_standard_mapping') {
    const payload = {
      standard: STANDARDS[standard],
      rules: listRulesByStandard(standard)
    };
    return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  }

  if (name === 'generate_vpat') {
    let audit;
    if (args.url) {
      const fetched = await fetchPublicHtml(args.url);
      audit = auditHtml(fetched.html, { url: fetched.finalUrl, mode: 'static' });
    } else if (typeof args.html === 'string') {
      audit = auditHtml(args.html, { url: null, mode: 'static' });
    } else {
      throw new Error('Provide either url or html');
    }
    const vpat = generateVpatMarkdown(audit, { productName: args.productName || 'Web Application', vendor: args.vendor || 'Organization' });
    return { content: [{ type: 'text', text: vpat }] };
  }

  if (name === 'compare_audits') {
    const cmp = compareAudits(args.previous, args.current);
    return { content: [{ type: 'text', text: JSON.stringify(cmp, null, 2) }] };
  }

  throw new Error(`Unknown tool: ${name}`);
}

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  if (method === 'notifications/initialized' || method === 'initialized') {
    return null;
  }

  try {
    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO
        }
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }

    if (method === 'tools/call') {
      const result = await handleToolCall(params?.name, params?.arguments || {});
      return { jsonrpc: '2.0', id, result };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  } catch (err) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32000, message: err?.message || String(err) }
    };
  }
}

export function startMcpServer({ stdin = process.stdin, stdout = process.stdout } = {}) {
  let buffer = '';
  stdin.setEncoding('utf8');
  stdin.on('data', async (chunk) => {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      let parsed;
      try {
        parsed = JSON.parse(line);
      } catch {
        stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`);
        continue;
      }
      const response = await handleRpcMessage(parsed);
      if (response) {
        stdout.write(`${JSON.stringify(response)}\n`);
      }
    }
  });
}
