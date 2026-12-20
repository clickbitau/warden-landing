const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const {
  extractPathAndQuery,
  isProxiedManifest,
  normalizeDownloadSubpath,
  proxyDownload,
} = require('./server');

async function startServer(handler) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

function rawRequest(baseUrl, reqPath, method = 'GET') {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl);
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: reqPath,
        method,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('isProxiedManifest matches only release JSON manifests', () => {
  assert.equal(isProxiedManifest('/latest.json'), true);
  assert.equal(isProxiedManifest('/versions.json'), true);
  assert.equal(isProxiedManifest('/releases/1.846/latest.json'), true);

  assert.equal(isProxiedManifest('/warden-os-1.846.iso'), false);
  assert.equal(isProxiedManifest('/warden-os-1.846.iso.sha256'), false);
  assert.equal(isProxiedManifest('/releases/1.846/warden-os-1.846.iso'), false);
  assert.equal(isProxiedManifest('/releases/1.846/sub/latest.json'), false);
  assert.equal(isProxiedManifest('/releases/latest.json'), false);
  assert.equal(isProxiedManifest('/'), false);
});

test('normalizeDownloadSubpath blocks traversal and control chars', () => {
  assert.deepEqual(normalizeDownloadSubpath('/dl/warden-os-1.846.iso'), {
    normalized: '/warden-os-1.846.iso',
    encoded: '/warden-os-1.846.iso',
  });
  assert.deepEqual(normalizeDownloadSubpath('/dl/../../etc/passwd'), {
    normalized: '/etc/passwd',
    encoded: '/etc/passwd',
  });
  assert.deepEqual(normalizeDownloadSubpath('/dl/%2e%2e/other/secret.iso'), {
    normalized: '/other/secret.iso',
    encoded: '/other/secret.iso',
  });
  assert.deepEqual(normalizeDownloadSubpath('/dl/releases/1.846/../1.845/latest.json'), {
    normalized: '/releases/1.845/latest.json',
    encoded: '/releases/1.845/latest.json',
  });
  assert.equal(normalizeDownloadSubpath('/dl/%ZZ'), null);
  assert.equal(normalizeDownloadSubpath('/dl/foo%0d%0aX-Injected:1'), null);
});

test('proxyDownload redirects files with 302 and proxies JSON manifests', async (t) => {
  const upstreamHits = [];
  const upstream = await startServer((req, res) => {
    upstreamHits.push({ method: req.method, url: req.url });
    if (req.url === '/warden/latest.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      if (req.method === 'HEAD') return res.end();
      return res.end(JSON.stringify({ version: '1.846', files: [{ kind: 'iso', url: 'warden-os-1.846.iso' }] }));
    }
    if (req.url === '/warden/versions.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ versions: [] }));
    }
    if (req.url === '/warden/releases/1.846/latest.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ version: '1.846' }));
    }
    res.writeHead(404);
    res.end('not found');
  });
  t.after(() => upstream.close());

  const prevOrigin = process.env.DL_ORIGIN;
  t.after(() => {
    if (prevOrigin === undefined) delete process.env.DL_ORIGIN;
    else process.env.DL_ORIGIN = prevOrigin;
  });

  const proxy = await startServer((req, res) => {
    const { pathname, search } = extractPathAndQuery(req.url);
    proxyDownload(req, res, pathname, search);
  });
  t.after(() => proxy.close());

  // 1. Test production-like R2 origin for 302 redirects (upstream never contacted).
  process.env.DL_ORIGIN = 'https://clickbit-downloads.clickbit.com.au/warden/';

  const headIso = await rawRequest(proxy.baseUrl, '/dl/warden-os-1.846.iso', 'HEAD');
  assert.equal(headIso.status, 302);
  assert.equal(
    headIso.headers.location,
    'https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso'
  );
  assert.equal(headIso.headers['cache-control'], 'no-store');
  assert.equal(headIso.body, '');

  const getIso = await rawRequest(proxy.baseUrl, '/dl/warden-os-1.846.iso', 'GET');
  assert.equal(getIso.status, 302);
  assert.equal(
    getIso.headers.location,
    'https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso'
  );
  assert.equal(getIso.headers['cache-control'], 'no-store');

  const getReleaseIso = await rawRequest(
    proxy.baseUrl,
    '/dl/releases/1.846/warden-os-1.846.iso',
    'GET'
  );
  assert.equal(getReleaseIso.status, 302);
  assert.equal(
    getReleaseIso.headers.location,
    'https://clickbit-downloads.clickbit.com.au/warden/releases/1.846/warden-os-1.846.iso'
  );

  // Path traversal is clamped inside /warden/.
  const traversal = await rawRequest(proxy.baseUrl, '/dl/../../secret.bin', 'GET');
  assert.equal(traversal.status, 302);
  assert.equal(
    traversal.headers.location,
    'https://clickbit-downloads.clickbit.com.au/warden/secret.bin'
  );

  const encodedTraversal = await rawRequest(proxy.baseUrl, '/dl/%2e%2e/secret.bin', 'GET');
  assert.equal(encodedTraversal.status, 302);
  assert.equal(
    encodedTraversal.headers.location,
    'https://clickbit-downloads.clickbit.com.au/warden/secret.bin'
  );

  const badEncoding = await rawRequest(proxy.baseUrl, '/dl/%ZZ', 'GET');
  assert.equal(badEncoding.status, 400);

  const postRes = await rawRequest(proxy.baseUrl, '/dl/warden-os-1.846.iso', 'POST');
  assert.equal(postRes.status, 405);
  assert.equal(postRes.headers.allow, 'GET, HEAD');

  assert.equal(upstreamHits.length, 0);

  // 2. Test proxying of small JSON manifests against local mock upstream.
  process.env.DL_ORIGIN = `${upstream.baseUrl}/warden/`;

  const latestRes = await rawRequest(proxy.baseUrl, '/dl/latest.json', 'GET');
  assert.equal(latestRes.status, 200);
  assert.equal(JSON.parse(latestRes.body).version, '1.846');

  const latestHead = await rawRequest(proxy.baseUrl, '/dl/latest.json', 'HEAD');
  assert.equal(latestHead.status, 200);
  assert.equal(latestHead.body, '');

  const versionsRes = await rawRequest(proxy.baseUrl, '/dl/versions.json', 'GET');
  assert.equal(versionsRes.status, 200);
  assert.deepEqual(JSON.parse(versionsRes.body), { versions: [] });

  const relLatestRes = await rawRequest(proxy.baseUrl, '/dl/releases/1.846/latest.json', 'GET');
  assert.equal(relLatestRes.status, 200);
  assert.equal(JSON.parse(relLatestRes.body).version, '1.846');

  assert.equal(upstreamHits.length, 4);

  // 3. Missing DL_ORIGIN returns 404.
  delete process.env.DL_ORIGIN;
  const unconfigured = await rawRequest(proxy.baseUrl, '/dl/warden-os-1.846.iso', 'GET');
  assert.equal(unconfigured.status, 404);
});

test('resolveDownloadUrl points Downloads buttons directly to R2 when dlOrigin is set', async () => {
  const { normalizeDlOrigin, resolveDownloadUrl } = await import(
    pathToFileURL(path.join(__dirname, 'lib', 'downloads.js')).href
  );

  const r2 = normalizeDlOrigin('https://clickbit-downloads.clickbit.com.au/warden/');
  assert.equal(r2, 'https://clickbit-downloads.clickbit.com.au/warden');
  assert.equal(normalizeDlOrigin('ftp://invalid.example'), '');

  assert.equal(
    resolveDownloadUrl('https://warden.clickbit.com.au/dl/warden-os-1.846.iso', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso'
  );
  assert.equal(
    resolveDownloadUrl('https://warden.clickbit.com.au/dl/releases/1.845/warden-os-1.845.iso', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/releases/1.845/warden-os-1.845.iso'
  );
  assert.equal(
    resolveDownloadUrl('/dl/warden-os-1.846.iso', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso'
  );
  assert.equal(
    resolveDownloadUrl('warden-os-1.846.iso', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso'
  );
  assert.equal(
    resolveDownloadUrl('https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/warden-os-1.846.iso'
  );
  assert.equal(
    resolveDownloadUrl('/dl/../../secret.bin', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/secret.bin'
  );
  assert.equal(
    resolveDownloadUrl('../../secret.bin', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/secret.bin'
  );
  assert.equal(
    resolveDownloadUrl('/dl/%2e%2e/secret.bin', r2),
    'https://clickbit-downloads.clickbit.com.au/warden/secret.bin'
  );

  // Without dlOrigin, falls back cleanly to same-origin /dl/...
  assert.equal(resolveDownloadUrl('warden-os-1.846.iso', ''), '/dl/warden-os-1.846.iso');
  assert.equal(
    resolveDownloadUrl('https://warden.clickbit.com.au/dl/warden-os-1.846.iso', ''),
    'https://warden.clickbit.com.au/dl/warden-os-1.846.iso'
  );
});
