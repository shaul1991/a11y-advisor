import { VERSION } from './version.mjs';
import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata',
  'instance-data'
]);

export function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    if (norm === '::1' || norm === '::') return true;
    if (norm.startsWith('fc') || norm.startsWith('fd')) return true;
    if (norm.startsWith('fe80:')) return true;
    if (norm.startsWith('::ffff:')) {
      return isPrivateIp(norm.slice(7));
    }
    return false;
  }
  return true;
}

export async function validatePublicUrl(rawUrl, { resolveDns = true } = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported protocol: ${parsed.protocol}`);
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!host || BLOCKED_HOSTNAMES.has(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error(`Blocked non-public host: ${host}`);
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error(`Blocked private IP: ${host}`);
    }
    return parsed.href;
  }
  if (resolveDns) {
    const records = await dns.lookup(host, { all: true });
    if (!records.length) {
      throw new Error(`DNS resolution failed for ${host}`);
    }
    for (const rec of records) {
      if (isPrivateIp(rec.address)) {
        throw new Error(`Blocked private resolved IP (${rec.address}) for ${host}`);
      }
    }
  }
  return parsed.href;
}

export async function fetchPublicHtml(rawUrl, { timeoutMs = 12000, maxBytes = 1024 * 1024, maxRedirects = 5, headers = {}, cookie = null } = {}) {
  let currentUrl = await validatePublicUrl(rawUrl);
  const initialOrigin = new URL(currentUrl).origin;
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const sameOrigin = new URL(currentUrl).origin === initialOrigin;
    const reqHeaders = {
      'user-agent': `a11y-advisor/${VERSION} (+https://github.com/shaul1991/a11y-advisor)`,
      accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8'
    };
    // Only attach custom auth headers / cookies on the initial origin to prevent credential leakage on cross-origin redirects
    if (sameOrigin) {
      for (const [k, v] of Object.entries(headers || {})) {
        if (k && v !== undefined) reqHeaders[k] = String(v);
      }
      if (cookie) reqHeaders.cookie = String(cookie);
    }
    let res;
    try {
      res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: reqHeaders
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) {
        throw new Error(`Redirect (${res.status}) without Location header at ${currentUrl}`);
      }
      const nextUrl = new URL(loc, currentUrl).href;
      currentUrl = await validatePublicUrl(nextUrl);
      continue;
    }

    const reader = res.body?.getReader();
    const chunks = [];
    let total = 0;
    let truncated = false;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (total + value.byteLength > maxBytes) {
          chunks.push(value.subarray(0, maxBytes - total));
          total = maxBytes;
          truncated = true;
          await reader.cancel();
          break;
        }
        chunks.push(value);
        total += value.byteLength;
      }
    }
    const buf = Buffer.concat(chunks);
    return {
      url: rawUrl,
      finalUrl: currentUrl,
      status: res.status,
      contentType: res.headers.get('content-type') || '',
      truncated,
      bytes: total,
      html: buf.toString('utf8')
    };
  }
  throw new Error(`Too many redirects (> ${maxRedirects})`);
}
