import { OLD_HOST, SITE_URL } from './seo.js';

const SITE_HOSTS = new Set([new URL(SITE_URL).host.toLowerCase(), OLD_HOST.toLowerCase()]);

/**
 * Normalize DL_ORIGIN to an origin + optional prefix without trailing slash,
 * or return '' when unset/invalid.
 */
export function normalizeDlOrigin(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return '';
  }
}

function cleanSubpath(rawSubpath) {
  let decoded = rawSubpath;
  try {
    decoded = decodeURIComponent(rawSubpath);
  } catch {
    return '';
  }
  const parts = [];
  for (const seg of decoded.replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      parts.pop();
      continue;
    }
    parts.push(encodeURIComponent(seg));
  }
  return parts.join('/');
}

/**
 * Resolve a manifest file URL. When dlOrigin (e.g. R2 custom domain + prefix) is
 * configured, rewrite same-site `/dl/...` URLs and relative paths directly to R2 so
 * Downloads page buttons skip the redirect hop.
 */
export function resolveDownloadUrl(url, dlOrigin = '') {
  if (!url) return '#';
  const s = String(url).trim();
  if (!s) return '#';

  const cleanOrigin = normalizeDlOrigin(dlOrigin);
  if (cleanOrigin) {
    let subpath = null;
    let search = '';

    if (/^https?:\/\//i.test(s)) {
      try {
        const parsed = new URL(s);
        if (SITE_HOSTS.has(parsed.host.toLowerCase()) && parsed.pathname.startsWith('/dl/')) {
          subpath = parsed.pathname.slice('/dl/'.length);
          search = parsed.search;
        } else {
          return s;
        }
      } catch {
        return s;
      }
    } else if (s.startsWith('/dl/')) {
      const qIdx = s.indexOf('?');
      subpath = (qIdx === -1 ? s : s.slice(0, qIdx)).slice('/dl/'.length);
      search = qIdx === -1 ? '' : s.slice(qIdx);
    } else if (!s.startsWith('/')) {
      const qIdx = s.indexOf('?');
      subpath = (qIdx === -1 ? s : s.slice(0, qIdx)).replace(/^\.?\//, '');
      search = qIdx === -1 ? '' : s.slice(qIdx);
    }

    if (subpath !== null) {
      const safe = cleanSubpath(subpath);
      return safe ? `${cleanOrigin}/${safe}${search}` : `${cleanOrigin}/${search}`;
    }
  }

  if (/^https?:\/\//i.test(s) || s.startsWith('/')) return s;
  return `/dl/${s.replace(/^\.?\//, '')}`;
}
