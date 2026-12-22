// Injected into the active tab via browser.scripting.executeScript
// Performs live rendered DOM + computed color contrast + WCAG 2.2 target size checks.
(function runA11yAdvisorDomAudit() {
  const HIGHLIGHT_CLASS = 'a11y-advisor-highlight';
  const STYLE_ID = 'a11y-advisor-highlight-style';

  function parseRgba(str) {
    const m = str && str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return null;
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
  }

  function luminance({ r, g, b }) {
    const [rs, gs, bs] = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  function contrastRatio(fg, bg) {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function effectiveBg(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0.1) return c;
      cur = cur.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }

  function isVisible(el) {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function hiddenFromName(el) {
    const style = getComputedStyle(el);
    return el.hidden || el.getAttribute('aria-hidden') === 'true' ||
      style.display === 'none' || style.visibility === 'hidden' || style.contentVisibility === 'hidden';
  }

  // Resolve common HTML/ARIA name sources. Directly referenced hidden text can name a control.
  function nameContent(el, includeHidden = false, exclude = null) {
    if (el === exclude || (!includeHidden && hiddenFromName(el))) return '';
    const aria = el.getAttribute('aria-label')?.trim();
    if (aria) return aria;
    if (el.localName === 'img') return el.getAttribute('alt')?.trim() || '';
    if (['script', 'style', 'template'].includes(el.localName)) return '';
    return Array.from(el.childNodes, (node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent;
      return node.nodeType === Node.ELEMENT_NODE ? nameContent(node, includeHidden, exclude) : '';
    }).join(' ').trim();
  }

  function accessibleName(el, allowContent = true) {
    const refs = (el.getAttribute('aria-labelledby') || '').trim().split(/\s+/)
      .filter(Boolean).map((id) => document.getElementById(id)).filter(Boolean);
    if (refs.length) {
      return refs.map((ref) => nameContent(ref, hiddenFromName(ref) || ref.getClientRects().length === 0)).join(' ').trim();
    }
    const label = el.getAttribute('aria-label')?.trim();
    if (label) return label;
    for (const nativeLabel of el.labels || []) {
      const text = nameContent(nativeLabel, false, el);
      if (text) return text;
    }
    if (allowContent) {
      const text = nameContent(el);
      if (text) return text;
    }
    return el.getAttribute('title')?.trim() || '';
  }

  function selectorOf(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return `${el.tagName.toLowerCase()}#${el.id}`;
    const cls = typeof el.className === 'string'
      ? el.className.trim().split(/\s+/).filter((c) => c && c !== HIGHLIGHT_CLASS).slice(0, 2).join('.')
      : '';
    return cls ? `${el.tagName.toLowerCase()}.${cls}` : el.tagName.toLowerCase();
  }

  function snippetOf(el) {
    const raw = (el.outerHTML || '').replace(/\s+/g, ' ').trim();
    return raw.length > 130 ? `${raw.slice(0, 129)}…` : raw;
  }

  // Clear previous highlights
  document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => el.classList.remove(HIGHLIGHT_CLASS));
  const flaggedElements = [];
  const findings = [];

  function push(ruleId, el, detail) {
    if (el && el.nodeType === 1) flaggedElements.push(el);
    findings.push({
      ruleId,
      selector: el ? selectorOf(el) : null,
      snippet: el ? snippetOf(el) : null,
      detail: detail || null
    });
  }

  // 1. html lang
  const lang = (document.documentElement.getAttribute('lang') || '').trim();
  if (!lang || !/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(lang)) {
    push('html-has-lang', document.documentElement, lang ? `Invalid lang="${lang}"` : 'Missing lang');
  }

  // 2. document title
  if (!document.title || !document.title.trim()) {
    push('document-title', document.head, 'Missing or empty <title>');
  }

  // 3. viewport zoom
  document.querySelectorAll('meta[name="viewport"]').forEach((m) => {
    const content = (m.getAttribute('content') || '').toLowerCase();
    const maxMatch = content.match(/maximum-scale\s*=\s*([0-9.]+)/);
    if (/user-scalable\s*=\s*(no|0)/.test(content) || (maxMatch && Number(maxMatch[1]) < 2)) {
      push('meta-viewport-zoom', m, content);
    }
  });

  // 4. images
  document.querySelectorAll('img').forEach((img) => {
    if (img.getAttribute('aria-hidden') === 'true' || ['presentation', 'none'].includes(img.getAttribute('role'))) return;
    if (!img.hasAttribute('alt') && !accessibleName(img)) {
      push('img-alt', img, img.src ? `src="${img.src.slice(0, 60)}"` : 'Missing alt');
    } else if (img.alt && (/^(img|image|photo|picture|icon|사진|이미지|그림)$/i.test(img.alt.trim()) || /\.(png|jpe?g|gif|webp|svg)$/i.test(img.alt.trim()))) {
      push('img-alt-suspicious', img, `alt="${img.alt.trim()}"`);
    }
  });

  // 5. form labels
  document.querySelectorAll('input, select, textarea').forEach((ctrl) => {
    if (ctrl.tagName === 'INPUT' && ['hidden', 'submit', 'reset', 'button', 'image'].includes((ctrl.type || 'text').toLowerCase())) return;
    if (!isVisible(ctrl)) return;
    if (!accessibleName(ctrl, false)) push('form-label', ctrl, ctrl.tagName.toLowerCase() + ' missing label');
  });

  // 6. buttons
  document.querySelectorAll('button').forEach((btn) => {
    if (!isVisible(btn)) return;
    if (!accessibleName(btn)) push('button-name', btn, 'Empty button');
  });

  // 7. links
  document.querySelectorAll('a[href]').forEach((a) => {
    if (!isVisible(a)) return;
    if (!accessibleName(a)) push('link-name', a, 'Link has no accessible name');
  });

  // 8. main landmark & h1
  if (!document.querySelector('main, [role="main"]')) {
    push('landmark-main', document.body, 'Missing <main> landmark');
  }
  if (!document.querySelector('h1')) {
    push('heading-h1', document.body, 'Missing <h1> heading');
  }

  // 9. positive tabindex
  document.querySelectorAll('[tabindex]').forEach((el) => {
    const val = Number(el.getAttribute('tabindex'));
    if (val > 0) push('tabindex-positive', el, `tabindex="${val}"`);
  });

  // 10. Live computed color contrast (WCAG 2.2 SC 1.4.3)
  let contrastChecked = 0;
  const textCandidates = document.querySelectorAll('p, a, button, span, li, label, h1, h2, h3, h4, h5, h6, td, th');
  for (const el of textCandidates) {
    if (contrastChecked >= 250) break;
    if (!isVisible(el)) continue;
    const directText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
    if (!directText) continue;
    contrastChecked += 1;
    const style = getComputedStyle(el);
    const fg = parseRgba(style.color);
    const bg = effectiveBg(el);
    if (!fg || !bg) continue;
    const ratio = contrastRatio(fg, bg);
    const fontSize = parseFloat(style.fontSize) || 16;
    const fontWeight = parseInt(style.fontWeight, 10) || 400;
    const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
    const minRatio = isLarge ? 3.0 : 4.5;
    if (ratio < minRatio) {
      push('color-contrast', el, `${ratio.toFixed(2)}:1 (min ${minRatio}:1)`);
    }
  }

  // 11. Live WCAG 2.2 SC 2.5.8 target size (24x24 CSS px)
  const targetSelector = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"]';
  const targets = Array.from(document.querySelectorAll(targetSelector))
    .filter((el) => isVisible(el) && !el.matches(':disabled') && !el.closest('[inert]'))
    .map((el) => {
      const rect = el.getBoundingClientRect();
      const small = rect.width < 24 || rect.height < 24;
      return { el, rect, small, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });

  function conflicts(target, other) {
    if (!target.small) return false;
    // WCAG 2.5.8 spacing exception: a 24px circle may touch but not overlap
    // another target or another undersized target's 24px circle.
    if (other.small && Math.hypot(target.x - other.x, target.y - other.y) < 24) return true;
    const dx = Math.max(other.rect.left - target.x, 0, target.x - other.rect.right);
    const dy = Math.max(other.rect.top - target.y, 0, target.y - other.rect.bottom);
    return Math.hypot(dx, dy) < 12;
  }

  function withinSentence(el) {
    if (getComputedStyle(el).display !== 'inline') return false;
    let current = el;
    while (current.parentElement) {
      const siblings = [...current.parentElement.childNodes];
      if (siblings.some((node) => node !== current && node.nodeType === Node.TEXT_NODE && node.textContent.trim())) return true;
      current = current.parentElement;
      if (getComputedStyle(current).display !== 'inline') break;
    }
    return false;
  }

  // Restrict comparisons to nearby rows. Neighbors still count even if their own size is exempt.
  const collisions = new Set();
  targets.sort((a, b) => a.rect.top - b.rect.top);
  for (let i = 0; i < targets.length; i++) {
    const first = targets[i];
    for (let j = i + 1; j < targets.length; j++) {
      const second = targets[j];
      if (second.rect.top >= first.rect.bottom + 24) break;
      if (conflicts(first, second)) collisions.add(first);
      if (conflicts(second, first)) collisions.add(second);
    }
  }
  let targetIssues = 0;
  for (const { el, rect } of collisions) {
    if (withinSentence(el)) continue;
    push('target-size', el, Math.round(rect.width) + '×' + Math.round(rect.height) +
      'px with a nearby target. Review equivalent controls, user-agent sizing, and essential exceptions.');
    if (++targetIssues === 20) break;
  }

  // Expose highlight toggle helper on window
  window.__a11yAdvisorToggleHighlight = (enable) => {
    let styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = `.${HIGHLIGHT_CLASS}{outline:3px solid #ff3b5c !important;outline-offset:2px !important;}`;
      document.head.appendChild(styleEl);
    }
    flaggedElements.forEach((el) => {
      if (enable) el.classList.add(HIGHLIGHT_CLASS);
      else el.classList.remove(HIGHLIGHT_CLASS);
    });
    return flaggedElements.length;
  };

  return {
    url: location.href,
    title: document.title,
    mode: 'browser-live',
    auditedAt: new Date().toISOString(),
    checkedRuleIds: [
      'html-has-lang', 'document-title', 'meta-viewport-zoom', 'img-alt', 'img-alt-suspicious',
      'form-label', 'button-name', 'link-name', 'landmark-main', 'heading-h1', 'tabindex-positive',
      'color-contrast', 'target-size'
    ],
    findings
  };
})();
