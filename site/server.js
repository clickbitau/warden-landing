const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const next = require('next');

const CANONICAL_ORIGIN = 'https://warden.clickbit.com.au';
const OLD_HOST = 'warden-landing.clickbit.com.au';

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailers',
  'transfer-encoding',
  'upgrade',
  'proxy-connection',
]);

function getRequestHost(req) {
  const raw = req.headers['x-forwarded-host'] || req.headers.host || '';
  const first = String(raw).split(',')[0].trim();
  return first.replace(/:\d+$/, '').toLowerCase();
}

function extractPathAndQuery(rawUrl) {
  let pathAndQuery = String(rawUrl || '/');
  if (/^https?:\/\//i.test(pathAndQuery)) {
    try {
      const parsed = new URL(pathAndQuery);
      pathAndQuery = parsed.pathname + parsed.search;
    } catch {
      pathAndQuery = '/';
    }
  }
  if (!pathAndQuery.startsWith('/')) pathAndQuery = '/' + pathAndQuery;
  pathAndQuery = pathAndQuery.replace(/^\/+/, '/');
  const qIdx = pathAndQuery.indexOf('?');
  const pathname = qIdx === -1 ? pathAndQuery : pathAndQuery.slice(0, qIdx);
  const search = qIdx === -1 ? '' : pathAndQuery.slice(qIdx);
  return { pathname, search, pathAndQuery };
}

function isHealthPath(pathname) {
  return /^\/(?:api\/)?(?:health(?:z|check)?|readyz|livez)(?:\/|$)/i.test(pathname);
}

function parseDlOrigin() {
  const raw = (process.env.DL_ORIGIN || '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed;
  } catch {
    return null;
  }
}

function proxyDownload(req, res, pathname, search) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      Allow: 'GET, HEAD',
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const dlBase = parseDlOrigin();
  if (!dlBase) {
    res.writeHead(404, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ error: 'Downloads origin is not configured' }));
    return;
  }

  let subpath = pathname.replace(/^\/dl(?=\/|$)/, '') || '/';
  subpath = path.posix.normalize(subpath);
  if (!subpath.startsWith('/')) subpath = '/' + subpath;

  const basePath = dlBase.pathname.replace(/\/+$/, '');
  const upstreamPath = basePath + subpath + search;

  const outHeaders = {};
  for (const [key, val] of Object.entries(req.headers)) {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lower) || lower === 'host' || lower === 'cookie') {
      continue;
    }
    if (val !== undefined) outHeaders[key] = val;
  }
  outHeaders.host = dlBase.host;

  const client = dlBase.protocol === 'https:' ? https : http;
  const upstreamReq = client.request(
    {
      protocol: dlBase.protocol,
      hostname: dlBase.hostname,
      port: dlBase.port || (dlBase.protocol === 'https:' ? 443 : 80),
      method: req.method,
      path: upstreamPath,
      headers: outHeaders,
    },
    (upstreamRes) => {
      const resHeaders = {};
      for (const [key, val] of Object.entries(upstreamRes.headers)) {
        const lower = key.toLowerCase();
        if (
          HOP_BY_HOP_HEADERS.has(lower) ||
          lower === 'set-cookie' ||
          lower === 'set-cookie2'
        ) {
          continue;
        }
        if (val !== undefined) resHeaders[key] = val;
      }

      res.writeHead(upstreamRes.statusCode || 502, resHeaders);
      if (req.method === 'HEAD') {
        upstreamRes.resume();
        res.end();
        return;
      }
      upstreamRes.pipe(res);
      upstreamRes.on('error', (err) => {
        if (!res.writableEnded) res.destroy(err);
      });
    }
  );

  upstreamReq.setTimeout(60000, () => {
    upstreamReq.destroy(new Error('Upstream request timeout'));
  });

  upstreamReq.on('error', (err) => {
    if (!res.headersSent) {
      res.writeHead(502, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify({ error: 'Upstream download error' }));
    } else if (!res.writableEnded) {
      res.destroy(err);
    }
  });

  res.on('close', () => {
    if (!res.writableEnded) upstreamReq.destroy();
  });

  upstreamReq.end();
}

const port = parseInt(process.env.PORT || '3000', 10);
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    const { pathname, search, pathAndQuery } = extractPathAndQuery(req.url);

    if (getRequestHost(req) === OLD_HOST && !isHealthPath(pathname)) {
      res.writeHead(301, {
        Location: `${CANONICAL_ORIGIN}${pathAndQuery}`,
      });
      res.end();
      return;
    }

    if (pathname === '/dl' || pathname.startsWith('/dl/')) {
      proxyDownload(req, res, pathname, search);
      return;
    }

    handle(req, res);
  });

  server.listen(port, () => {
    console.log(
      `> Server listening at http://0.0.0.0:${port} as ${dev ? 'development' : process.env.NODE_ENV}`
    );
  });
});
