import { VERSION } from './version.mjs';
import { RULES, SEVERITY_WEIGHT } from './standards.mjs';

const AMBIGUOUS_LINK_TEXTS = new Set([
  'click here',
  'here',
  'more',
  'read more',
  'learn more',
  'details',
  'link',
  'go',
  'see more',
  '여기',
  '여기 클릭',
  '클릭',
  '더보기',
  '더 보기',
  '자세히',
  '자세히 보기',
  '바로가기',
  '링크'
]);

const PLACEHOLDER_ALT_RE = /^(img|image|photo|picture|icon|graphic|banner|logo|untitled|사진|이미지|그림|아이콘|배너)$/i;
const FILENAME_ALT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp|ico)$/i;
const BCP47_RE = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/;
const VALID_ARIA_ROLES = new Set([
  'alert', 'alertdialog', 'application', 'article', 'banner', 'blockquote', 'button', 'caption',
  'cell', 'checkbox', 'code', 'columnheader', 'combobox', 'complementary', 'contentinfo',
  'definition', 'deletion', 'dialog', 'directory', 'document', 'emphasis', 'feed', 'figure',
  'form', 'generic', 'grid', 'gridcell', 'group', 'heading', 'img', 'insertion', 'link', 'list',
  'listbox', 'listitem', 'log', 'main', 'mark', 'marquee', 'math', 'meter', 'menu', 'menubar',
  'menuitem', 'menuitemcheckbox', 'menuitemradio', 'navigation', 'none', 'note', 'option',
  'paragraph', 'presentation', 'progressbar', 'radio', 'radiogroup', 'region', 'row', 'rowgroup',
  'rowheader', 'scrollbar', 'search', 'searchbox', 'separator', 'slider', 'spinbutton', 'status',
  'strong', 'subscript', 'superscript', 'switch', 'tab', 'table', 'tablist', 'tabpanel', 'term',
  'textbox', 'time', 'timer', 'toolbar', 'tooltip', 'tree', 'treegrid', 'treeitem'
]);

function stripCommentsAndScripts(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, '');
}

function parseAttrs(attrString) {
  const attrs = Object.create(null);
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = re.exec(attrString))) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = val;
  }
  return attrs;
}

function decodeText(raw) {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function snippetOf(raw, maxLen = 140) {
  const compact = raw.replace(/\s+/g, ' ').trim();
  return compact.length > maxLen ? `${compact.slice(0, maxLen - 1)}…` : compact;
}

const DOCUMENT_RULE_IDS = new Set(['html-has-lang', 'document-title', 'landmark-main', 'skip-link', 'heading-h1']);
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const LABELABLE_TAGS = new Set(['button', 'input', 'meter', 'output', 'progress', 'select', 'textarea']);

function isLabelable(node) {
  return LABELABLE_TAGS.has(node.tag) && !(node.tag === 'input' && node.attrs.type?.toLowerCase() === 'hidden');
}

// Resolve ID references and native labels by element identity in the submitted markup.
function indexMarkup(html) {
  const tokens = /<(\/?)([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  const stack = [];
  const byTag = new Map();
  const byId = new Map();
  const idCounts = new Map();
  let offset = 0;
  for (const token of html.matchAll(tokens)) {
    const parent = stack.at(-1);
    if (parent && token.index > offset) parent.children.push(html.slice(offset, token.index));
    offset = token.index + token[0].length;
    const tag = token[2].toLowerCase();
    if (token[1]) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack[i].end = offset;
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const attrs = parseAttrs(token[3]);
    const node = { tag, attrs, children: [], start: token.index, end: offset, startTag: token[0] };
    if (parent) parent.children.push(node);
    if (!byTag.has(tag)) byTag.set(tag, []);
    byTag.get(tag).push(node);
    if (attrs.id) {
      idCounts.set(attrs.id, (idCounts.get(attrs.id) || 0) + 1);
      if (!byId.has(attrs.id)) byId.set(attrs.id, node);
    }
    if (!VOID_TAGS.has(tag)) stack.push(node);
  }
  if (stack.length && offset < html.length) stack.at(-1).children.push(html.slice(offset));
  return { byTag, byId, idCounts };
}

function* descendants(node) {
  const pending = [...node.children].reverse();
  while (pending.length) {
    const child = pending.pop();
    yield child;
    if (typeof child !== 'string') {
      for (let i = child.children.length - 1; i >= 0; i--) pending.push(child.children[i]);
    }
  }
}

function contentName(node, { skipControls = false, includeHidden = false } = {}) {
  const words = [];
  const pending = [...node.children].reverse();
  while (pending.length) {
    const child = pending.pop();
    if (typeof child === 'string') {
      words.push(decodeText(child));
      continue;
    }
    if (!includeHidden && (Object.hasOwn(child.attrs, 'hidden') || child.attrs['aria-hidden'] === 'true')) continue;
    if (skipControls && isLabelable(child)) continue;
    const own = child.attrs['aria-label']?.trim() || child.attrs.alt?.trim();
    if (own) {
      words.push(own);
    } else {
      for (let i = child.children.length - 1; i >= 0; i--) pending.push(child.children[i]);
    }
  }
  return words.filter(Boolean).join(' ').trim();
}

function ariaName(attrs, byId) {
  const refs = (attrs['aria-labelledby'] || '').trim().split(/\s+/).map(id => byId.get(id)).filter(Boolean);
  if (refs.length) {
    return refs.map(node => {
      const includeHidden = Object.hasOwn(node.attrs, 'hidden') || node.attrs['aria-hidden'] === 'true';
      return node.attrs['aria-label']?.trim() || node.attrs.alt?.trim() || contentName(node, { includeHidden }) || node.attrs.title?.trim() || '';
    }).join(' ').trim();
  }
  return attrs['aria-label']?.trim() || undefined;
}

function indexControlLabels(byTag, byId) {
  const labels = new Map();
  for (const label of byTag.get('label') || []) {
    const explicit = Object.hasOwn(label.attrs, 'for');
    let control = explicit ? byId.get(label.attrs.for) : undefined;
    if (!explicit) {
      for (const child of descendants(label)) {
        if (typeof child !== 'string' && isLabelable(child)) {
          control = child;
          break;
        }
      }
    }
    if (!control || !isLabelable(control)) continue;
    const text = ariaName(label.attrs, byId) ?? contentName(label, { skipControls: true });
    if (text) labels.set(control, text);
  }
  return labels;
}

function addFinding(findings, ruleId, details = {}) {
  const rule = RULES[ruleId];
  if (!rule) return;
  findings.push({
    ruleId,
    severity: rule.severity,
    role: rule.role,
    legalRisk: rule.legalRisk,
    standards: rule.standards,
    selector: details.selector || null,
    snippet: details.snippet || null,
    detail: details.detail || null
  });
}

export function calculateScore(findings) {
  const seenCounts = Object.create(null);
  let penalty = 0;
  for (const f of findings) {
    const count = (seenCounts[f.ruleId] || 0) + 1;
    seenCounts[f.ruleId] = count;
    const base = SEVERITY_WEIGHT[f.severity] || 4;
    // First instance full weight, additional instances diminishing weight (capped per rule)
    if (count === 1) penalty += base;
    else if (count <= 4) penalty += Math.max(1, Math.round(base * 0.25));
  }
  return Math.max(0, Math.min(100, 100 - penalty));
}

export function summarizeFindings(findings) {
  const bySeverity = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  const byRole = { developer: 0, designer: 0, content: 0 };
  const ruleIds = new Set();
  for (const f of findings) {
    if (bySeverity[f.severity] !== undefined) bySeverity[f.severity] += 1;
    if (byRole[f.role] !== undefined) byRole[f.role] += 1;
    ruleIds.add(f.ruleId);
  }
  const score = calculateScore(findings);
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  return {
    score,
    grade,
    totalFindings: findings.length,
    uniqueRulesViolated: ruleIds.size,
    bySeverity,
    byRole
  };
}

export function auditHtml(rawHtml, { url = null, mode = 'static' } = {}) {
  const html = typeof rawHtml === 'string' ? rawHtml : '';
  const cleaned = stripCommentsAndScripts(html);
  const findings = [];
  const { byTag, byId, idCounts } = indexMarkup(cleaned);
  const controlLabels = indexControlLabels(byTag, byId);
  const isFullDocument = /<html\b|<head\b|<body\b/i.test(cleaned);

  // 1. html-has-lang (only when full document)
  const htmlTagMatch = cleaned.match(/<html\b([^>]*)>/i);
  if (isFullDocument) {
    const htmlAttrs = htmlTagMatch ? parseAttrs(htmlTagMatch[1]) : {};
    const lang = (htmlAttrs.lang || htmlAttrs['xml:lang'] || '').trim();
    if (!lang || !BCP47_RE.test(lang)) {
      addFinding(findings, 'html-has-lang', {
        selector: 'html',
        snippet: htmlTagMatch ? snippetOf(htmlTagMatch[0]) : '<html>',
        detail: lang ? `Invalid lang="${lang}"` : 'Missing lang attribute'
      });
    }
  }

  // 2. document-title (full document)
  if (isFullDocument) {
    const titleMatch = cleaned.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const titleText = titleMatch ? decodeText(titleMatch[1]) : '';
    if (!titleText) {
      addFinding(findings, 'document-title', {
        selector: 'head > title',
        snippet: titleMatch ? snippetOf(titleMatch[0]) : '<head> (no <title>)',
        detail: 'Missing or empty <title>'
      });
    }
  }

  // 3. meta-viewport-zoom & 3b. meta-refresh-redirect
  const metaRe = /<meta\b([^>]*)>/gi;
  let metaMatch;
  while ((metaMatch = metaRe.exec(cleaned))) {
    const attrs = parseAttrs(metaMatch[1]);
    if ((attrs.name || '').toLowerCase() === 'viewport' && attrs.content) {
      const content = attrs.content.toLowerCase();
      const blocksScalable = /user-scalable\s*=\s*(no|0)/i.test(content);
      const maxScaleMatch = content.match(/maximum-scale\s*=\s*([0-9.]+)/i);
      const blocksScale = maxScaleMatch && Number(maxScaleMatch[1]) < 2;
      if (blocksScalable || blocksScale) {
        addFinding(findings, 'meta-viewport-zoom', {
          selector: 'meta[name="viewport"]',
          snippet: snippetOf(metaMatch[0]),
          detail: attrs.content
        });
      }
    }
    if ((attrs['http-equiv'] || '').toLowerCase() === 'refresh' && attrs.content) {
      const delayMatch = attrs.content.trim().match(/^(\d+)/);
      const delaySec = delayMatch ? Number(delayMatch[1]) : 0;
      if (delaySec > 0) {
        addFinding(findings, 'meta-refresh-redirect', {
          selector: 'meta[http-equiv="refresh"]',
          snippet: snippetOf(metaMatch[0]),
          detail: `content="${attrs.content}"`
        });
      }
    }
  }

  // 4 & 5. img-alt & img-alt-suspicious
  const imgRe = /<img\b([^>]*)>/gi;
  let imgMatch;
  while ((imgMatch = imgRe.exec(cleaned))) {
    const attrs = parseAttrs(imgMatch[1]);
    const role = (attrs.role || '').toLowerCase();
    const ariaHidden = (attrs['aria-hidden'] || '').toLowerCase() === 'true';
    if (role === 'presentation' || role === 'none' || ariaHidden) continue;
    if (!Object.prototype.hasOwnProperty.call(attrs, 'alt') && !ariaName(attrs, byId)) {
      addFinding(findings, 'img-alt', {
        selector: attrs.id ? `img#${attrs.id}` : 'img',
        snippet: snippetOf(imgMatch[0]),
        detail: attrs.src ? `src="${attrs.src.slice(0, 80)}"` : 'Missing alt'
      });
    } else if (attrs.alt) {
      const trimmedAlt = attrs.alt.trim();
      if (PLACEHOLDER_ALT_RE.test(trimmedAlt) || FILENAME_ALT_RE.test(trimmedAlt)) {
        addFinding(findings, 'img-alt-suspicious', {
          selector: attrs.id ? `img#${attrs.id}` : 'img',
          snippet: snippetOf(imgMatch[0]),
          detail: `alt="${trimmedAlt}"`
        });
      }
    }
  }

  // 6. form-label
  for (const tag of ['input', 'select', 'textarea']) {
    for (const control of byTag.get(tag) || []) {
      const attrs = control.attrs;
      const type = (attrs.type || 'text').toLowerCase();
      if (tag === 'input' && ['hidden', 'submit', 'reset', 'button', 'image'].includes(type)) continue;
      if ((attrs['aria-hidden'] || '').toLowerCase() === 'true') continue;
      const name = ariaName(attrs, byId) ?? (controlLabels.get(control) || attrs.title?.trim());
      if (!name) {
        addFinding(findings, 'form-label', {
          selector: attrs.id ? `${tag}#${attrs.id}` : attrs.name ? `${tag}[name="${attrs.name}"]` : tag,
          snippet: snippetOf(control.startTag),
          detail: `${tag}${tag === 'input' ? `[type="${type}"]` : ''} has no label`
        });
      }
      if ((attrs['aria-invalid'] || '').toLowerCase() === 'true' && !attrs['aria-describedby']?.trim() && !attrs['aria-errormessage']?.trim()) {
        addFinding(findings, 'form-error-describedby', {
          selector: attrs.id ? `${tag}#${attrs.id}` : tag,
          snippet: snippetOf(control.startTag),
          detail: 'aria-invalid="true" without aria-describedby or aria-errormessage'
        });
      }
    }
  }

  // 7. button-name
  for (const button of byTag.get('button') || []) {
    const attrs = button.attrs;
    if (attrs['aria-hidden']?.toLowerCase() === 'true') continue;
    const name = ariaName(attrs, byId) ?? (controlLabels.get(button) || contentName(button) || attrs.title?.trim());
    if (!name) {
      addFinding(findings, 'button-name', {
        selector: attrs.id ? `button#${attrs.id}` : 'button',
        snippet: snippetOf(cleaned.slice(button.start, button.end)),
        detail: 'Empty button with no accessible name'
      });
    }
  }

  // 8 & 9. link-name & link-ambiguous
  let hasSkipLink = false;
  let linkIndex = 0;
  for (const link of byTag.get('a') || []) {
    const attrs = link.attrs;
    if (!Object.prototype.hasOwnProperty.call(attrs, 'href')) continue;
    linkIndex += 1;
    const text = contentName(link);
    const href = (attrs.href || '').trim();
    if (linkIndex <= 3 && href.startsWith('#') && href.length > 1 && /skip|main|content|본문|바로가기/i.test(`${text} ${attrs['aria-label'] || ''} ${href}`)) {
      hasSkipLink = true;
    }
    if ((attrs['aria-hidden'] || '').toLowerCase() === 'true') continue;
    const accessibleName = ariaName(attrs, byId) ?? (text || attrs.title?.trim());
    if (!accessibleName) {
      addFinding(findings, 'link-name', {
        selector: attrs.id ? `a#${attrs.id}` : `a[href="${href.slice(0, 60)}"]`,
        snippet: snippetOf(cleaned.slice(link.start, link.end)),
        detail: `href="${href.slice(0, 80)}"`
      });
    } else if (accessibleName && AMBIGUOUS_LINK_TEXTS.has(accessibleName.toLowerCase())) {
      addFinding(findings, 'link-ambiguous', {
        selector: attrs.id ? `a#${attrs.id}` : 'a',
        snippet: snippetOf(cleaned.slice(link.start, link.end)),
        detail: `text="${accessibleName}"`
      });
    }
  }

  // 10. landmark-main (full document)
  const hasMain = /<main\b/i.test(cleaned) || /role\s*=\s*["']main["']/i.test(cleaned);
  if (isFullDocument && !hasMain) {
    addFinding(findings, 'landmark-main', {
      selector: 'body',
      snippet: '<body> (no <main> landmark)',
      detail: 'Missing <main> or role="main"'
    });
  }

  // 11. skip-link (full document with <nav> or <header>)
  const hasNav = /<nav\b|<header\b|role\s*=\s*["']navigation["']/i.test(cleaned);
  if (isFullDocument && hasNav && !hasSkipLink) {
    addFinding(findings, 'skip-link', {
      selector: 'body',
      snippet: 'No skip link before navigation',
      detail: 'Add a skip-to-content link as the first focusable element'
    });
  }

  // 12 & 13. heading-h1 & heading-order
  const headingRe = /<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;
  let hMatch;
  let h1Count = 0;
  let prevLevel = 0;
  while ((hMatch = headingRe.exec(cleaned))) {
    const level = Number(hMatch[1]);
    if (level === 1) h1Count += 1;
    if (prevLevel > 0 && level - prevLevel > 1) {
      addFinding(findings, 'heading-order', {
        selector: `h${level}`,
        snippet: snippetOf(hMatch[0]),
        detail: `Skipped from <h${prevLevel}> to <h${level}>`
      });
    }
    prevLevel = level;
  }
  if (isFullDocument && h1Count === 0) {
    addFinding(findings, 'heading-h1', {
      selector: 'body',
      snippet: 'No <h1> element found',
      detail: 'Missing primary <h1> heading'
    });
  }

  // 14. tabindex-positive
  const tabindexRe = /<([a-z0-9-]+)\b([^>]*\btabindex\s*=\s*["']?([0-9]+)["']?[^>]*)>/gi;
  let tiMatch;
  while ((tiMatch = tabindexRe.exec(cleaned))) {
    const val = Number(tiMatch[3]);
    if (val > 0) {
      addFinding(findings, 'tabindex-positive', {
        selector: `${tiMatch[1]}[tabindex="${val}"]`,
        snippet: snippetOf(tiMatch[0]),
        detail: `tabindex="${val}"`
      });
    }
  }

  // 15. aria-hidden-focus
  const ariaHiddenBlockRe = /<([a-z0-9-]+)\b[^>]*aria-hidden\s*=\s*["']true["'][^>]*>([\s\S]*?)<\/\1>/gi;
  let ahMatch;
  while ((ahMatch = ariaHiddenBlockRe.exec(cleaned))) {
    const inner = ahMatch[2];
    const focusable = inner.match(/<(a\b[^>]*href|button\b|input\b|select\b|textarea\b)[^>]*>/i);
    if (focusable && !/tabindex\s*=\s*["']-1["']/i.test(focusable[0]) && !/\bdisabled\b/i.test(focusable[0])) {
      addFinding(findings, 'aria-hidden-focus', {
        selector: `${ahMatch[1]}[aria-hidden="true"]`,
        snippet: snippetOf(focusable[0]),
        detail: 'Focusable descendant inside aria-hidden="true"'
      });
    }
  }

  // 16. duplicate-id
  for (const [idVal, count] of idCounts) {
    if (count > 1) {
      addFinding(findings, 'duplicate-id', {
        selector: `#${idVal}`,
        snippet: `id="${idVal}" (${count} occurrences)`,
        detail: `Appears ${count} times`
      });
    }
  }

  // 17. iframe-title
  const iframeRe = /<iframe\b([^>]*)>/gi;
  let ifMatch;
  while ((ifMatch = iframeRe.exec(cleaned))) {
    const attrs = parseAttrs(ifMatch[1]);
    if ((attrs['aria-hidden'] || '').toLowerCase() === 'true' || (attrs.tabindex === '-1' && !attrs.src)) continue;
    if (!(ariaName(attrs, byId) ?? attrs.title?.trim())) {
      addFinding(findings, 'iframe-title', {
        selector: attrs.id ? `iframe#${attrs.id}` : 'iframe',
        snippet: snippetOf(ifMatch[0]),
        detail: attrs.src ? `src="${attrs.src.slice(0, 80)}"` : 'Missing title'
      });
    }
  }

  // 18. table-headers
  const tableRe = /<table\b([^>]*)>([\s\S]*?)<\/table>/gi;
  let tbMatch;
  while ((tbMatch = tableRe.exec(cleaned))) {
    const attrs = parseAttrs(tbMatch[1]);
    const role = (attrs.role || '').toLowerCase();
    if (role === 'presentation' || role === 'none') continue;
    const inner = tbMatch[2];
    if (/<td\b/i.test(inner) && !/<th\b/i.test(inner) && !/role\s*=\s*["'](columnheader|rowheader)["']/i.test(inner)) {
      addFinding(findings, 'table-headers', {
        selector: attrs.id ? `table#${attrs.id}` : 'table',
        snippet: snippetOf(`<table${tbMatch[1]}>`),
        detail: 'Data table has <td> cells but no <th> headers'
      });
    }
  }

  // 19. media-autoplay
  const mediaRe = /<(video|audio)\b([^>]*)>/gi;
  let mdMatch;
  while ((mdMatch = mediaRe.exec(cleaned))) {
    const attrs = parseAttrs(mdMatch[2]);
    if (Object.prototype.hasOwnProperty.call(attrs, 'autoplay') && !Object.prototype.hasOwnProperty.call(attrs, 'muted')) {
      addFinding(findings, 'media-autoplay', {
        selector: mdMatch[1].toLowerCase(),
        snippet: snippetOf(mdMatch[0]),
        detail: `${mdMatch[1].toLowerCase()} has autoplay without muted`
      });
    }
  }

  // 20. aria-valid-role
  const roleRe = /<([a-z0-9-]+)\b([^>]*\brole\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*)>/gi;
  let roleMatch;
  while ((roleMatch = roleRe.exec(cleaned))) {
    const rawRoles = (roleMatch[3] || roleMatch[4] || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!rawRoles.length) continue;
    const valid = rawRoles.some((r) => VALID_ARIA_ROLES.has(r));
    if (!valid) {
      addFinding(findings, 'aria-valid-role', {
        selector: `${roleMatch[1]}[role="${rawRoles.join(' ')}"]`,
        snippet: snippetOf(roleMatch[0]),
        detail: `Unknown ARIA role "${rawRoles.join(' ')}"`
      });
    }
  }

  // 21. dialog-accessible
  const dialogRe = /<(dialog|[a-z0-9-]+)\b([^>]*)>/gi;
  let dlgMatch;
  while ((dlgMatch = dialogRe.exec(cleaned))) {
    const tag = dlgMatch[1].toLowerCase();
    const attrs = parseAttrs(dlgMatch[2]);
    const role = (attrs.role || '').toLowerCase();
    const isDialog = tag === 'dialog' || role === 'dialog' || role === 'alertdialog';
    if (!isDialog) continue;
    if ((attrs['aria-hidden'] || '').toLowerCase() === 'true') continue;
    if (!(ariaName(attrs, byId) ?? attrs.title?.trim())) {
      addFinding(findings, 'dialog-accessible', {
        selector: attrs.id ? `${tag}#${attrs.id}` : `${tag}${role ? `[role="${role}"]` : ''}`,
        snippet: snippetOf(dlgMatch[0]),
        detail: 'Dialog missing aria-labelledby or aria-label'
      });
    }
  }

  return {
    tool: 'a11y-advisor',
    version: VERSION,
    checkedRuleIds: Object.values(RULES)
      .filter(rule => (rule.mode === 'static' || rule.mode === 'both') && (isFullDocument || !DOCUMENT_RULE_IDS.has(rule.id)))
      .map(rule => rule.id),
    mode,
    url,
    auditedAt: new Date().toISOString(),
    summary: summarizeFindings(findings),
    findings
  };
}
